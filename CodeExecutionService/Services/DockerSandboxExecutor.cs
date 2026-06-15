using System.Diagnostics;
using System.Formats.Tar;
using System.Text;
using Contracts.Enums;
using Docker.DotNet;
using Docker.DotNet.Models;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace CodeExecutionService.Services;

public class DockerSandboxExecutor : ISandboxExecutor
{
    private readonly DockerClient _docker;
    private readonly SandboxOptions _options;
    private readonly ILogger<DockerSandboxExecutor> _logger;

    private static readonly Dictionary<ProgrammingLanguage, (string ImageSuffix, string FileName)> LanguageMap = new()
    {
        [ProgrammingLanguage.Python]     = ("python", "main.py"),
        [ProgrammingLanguage.JavaScript] = ("node",   "main.js"),
        [ProgrammingLanguage.Java]       = ("java",   "Main.java"),
        [ProgrammingLanguage.Cpp]        = ("cpp",    "main.cpp"),
        [ProgrammingLanguage.CSharp]     = ("csharp", "Program.cs"),
    };

    private static readonly HashSet<ProgrammingLanguage> CompiledLanguages = new()
    {
        ProgrammingLanguage.Java,
        ProgrammingLanguage.Cpp,
        ProgrammingLanguage.CSharp
    };

    public DockerSandboxExecutor(
        DockerClient docker,
        IOptions<SandboxOptions> options,
        ILogger<DockerSandboxExecutor> logger)
    {
        _docker = docker;
        _options = options.Value;
        _logger = logger;
    }

    public async Task<ExecutionResult> ExecuteCodeAsync(
        string code,
        ProgrammingLanguage language,
        string input,
        int timeLimit,
        int memoryLimit,
        string? sharedVolumeName = null,
        bool skipCompile = false)
    {
        if (!LanguageMap.TryGetValue(language, out var langCfg))
        {
            return Fail($"Unsupported language: {language}", SubmissionStatus.RuntimeError);
        }

        var (imageSuffix, fileName) = langCfg;
        var image = $"{_options.ImagePrefix}/sandbox-{imageSuffix}:latest";
        var jobId = Guid.NewGuid().ToString("N");

        try
        {
            return await RunContainerAsync(image, jobId, fileName, code, input, timeLimit, memoryLimit, language, sharedVolumeName, skipCompile);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            _logger.LogError(ex, "Sandbox execution failed for {Image}", image);
            return Fail($"Execution error: {ex.Message}", SubmissionStatus.RuntimeError);
        }
    }

    public async Task<List<TestCaseExecutionResult>> ExecuteCodeWithTestCasesAsync(
        string code,
        ProgrammingLanguage language,
        List<TestCaseInput> testCases,
        int timeLimit,
        int memoryLimit)
    {
        var results = new List<TestCaseExecutionResult>();
        var isCompiled = CompiledLanguages.Contains(language);
        string? sharedVolumeName = null;

        try
        {
            // For compiled languages, create a shared compilation volume
            if (isCompiled)
            {
                sharedVolumeName = $"cp-compile-{Guid.NewGuid():N}";
                await _docker.Volumes.CreateAsync(new VolumesCreateParameters { Name = sharedVolumeName });
            }

            foreach (var testCase in testCases)
            {
                var result = await ExecuteCodeAsync(code, language, testCase.Input, timeLimit, memoryLimit, 
                    sharedVolumeName, isCompiled && sharedVolumeName != null);
                
                var passed = result.Success && 
                             result.Status == SubmissionStatus.Accepted && 
                             CompareOutputs(result.Output, testCase.ExpectedOutput);

                results.Add(new TestCaseExecutionResult(
                    testCase.TestCaseId,
                    passed,
                    result.Output,
                    testCase.ExpectedOutput,
                    result.ExecutionTime,
                    result.Error,
                    passed ? SubmissionStatus.Accepted : result.Status
                ));
            }

            return results;
        }
        finally
        {
            // Clean up shared compilation volume
            if (sharedVolumeName != null)
            {
                try
                {
                    await _docker.Volumes.RemoveAsync(sharedVolumeName, force: true);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Failed to remove shared compilation volume {Volume}", sharedVolumeName);
                }
            }
        }
    }

    private async Task<ExecutionResult> RunContainerAsync(
        string image, string jobId, string fileName, string code, string input, int timeLimit, int memoryLimit,
        ProgrammingLanguage language, string? sharedVolumeName = null, bool skipCompile = false)
    {
        long memoryBytes = (long)memoryLimit * 1024 * 1024;
        var volumeName = $"cp-job-{jobId}";

        // Per-job named volume shared with the sandbox container (works in Docker-out-of-Docker;
        // host bind mounts cannot reach paths inside this service's own container).
        await _docker.Volumes.CreateAsync(new VolumesCreateParameters { Name = volumeName });

        // C# needs writable home directory for dotnet configuration
        var tmpfsMounts = new Dictionary<string, string> { ["/tmp"] = "rw,exec,size=64m" };
        if (language == ProgrammingLanguage.CSharp)
        {
            tmpfsMounts["/home/runner"] = "rw,size=64m";
        }

        var createParams = new CreateContainerParameters
        {
            Image = image,
            AttachStdin = true,
            AttachStdout = true,
            AttachStderr = true,
            OpenStdin = true,
            StdinOnce = true,
            Env = skipCompile ? new List<string> { "SKIP_COMPILE=1" } : null,
            HostConfig = new HostConfig
            {
                NetworkMode = "none",
                ReadonlyRootfs = true,
                Tmpfs = tmpfsMounts,
                Mounts = new List<Mount>
                {
                    new Mount { Type = "volume", Source = volumeName, Target = "/sandbox", ReadOnly = false }
                },
                Memory = memoryBytes,
                MemorySwap = memoryBytes,
                NanoCPUs = 1_000_000_000L,
                PidsLimit = 128,
                CapDrop = new List<string> { "ALL" },
                SecurityOpt = new List<string> { "no-new-privileges" },
            }
        };

        // Add shared compilation volume mount for compiled languages
        if (sharedVolumeName != null)
        {
            createParams.HostConfig.Mounts.Add(new Mount
            {
                Type = "volume",
                Source = sharedVolumeName,
                Target = "/compile",
                ReadOnly = false
            });
        }

        CreateContainerResponse created;
        try
        {
            created = await _docker.Containers.CreateContainerAsync(createParams);
        }
        catch (DockerImageNotFoundException)
        {
            await TryRemoveVolumeAsync(volumeName);
            _logger.LogError("Sandbox image {Image} not found — build the sandbox images first", image);
            return Fail($"Sandbox image '{image}' not found. Run `docker build` for the sandbox images first.", SubmissionStatus.RuntimeError);
        }

        var containerId = created.ID;
        _logger.LogInformation("Container {ShortId} created for {Image}", containerId[..12], image);

        try
        {
            // Inject the user's code into /sandbox (volume) before the container starts.
            await using (var tar = BuildCodeTar(fileName, code))
            {
                await _docker.Containers.ExtractArchiveToContainerAsync(
                    containerId,
                    new ContainerPathStatParameters { Path = "/sandbox", AllowOverwriteDirWithFile = false },
                    tar);
            }

            // Always write an input file (even when empty) so the sandbox runs with a
            // redirected stdin that hits EOF immediately. Without this, programs that read
            // stdin (e.g. JS readline) hang forever on empty input and time out.
            await using (var inputTar = BuildInputTar("input.txt", input ?? string.Empty))
            {
                await _docker.Containers.ExtractArchiveToContainerAsync(
                    containerId,
                    new ContainerPathStatParameters { Path = "/sandbox", AllowOverwriteDirWithFile = false },
                    inputTar);
            }

            var attachParams = new ContainerAttachParameters
            {
                Stdin = false,
                Stdout = true,
                Stderr = true,
                Stream = true,
            };

            using var stream = await _docker.Containers.AttachContainerAsync(containerId, tty: false, attachParams);
            await _docker.Containers.StartContainerAsync(containerId, new ContainerStartParameters());

            // Allow time for startup overhead + actual execution
            using var cts = new CancellationTokenSource(timeLimit + 10_000);
            var sw = Stopwatch.StartNew();

            (string Stdout, string Stderr) output;
            try
            {
                output = await stream.ReadOutputToEndAsync(cts.Token);
            }
            catch (OperationCanceledException)
            {
                sw.Stop();
                _logger.LogWarning("Container {ShortId} killed — time limit exceeded", containerId[..12]);
                return Fail("Time limit exceeded", SubmissionStatus.TimeLimitExceeded);
            }

            sw.Stop();
            var wallClockMs = (int)sw.ElapsedMilliseconds;

            var waitResp = await _docker.Containers.WaitContainerAsync(containerId, CancellationToken.None);
            var exitCode = (int)waitResp.StatusCode;

            // Compiled language compile error: run.sh exits 2 and prefixes stderr with "CE: "
            if (exitCode == 2 && output.Stderr.StartsWith("CE:", StringComparison.Ordinal))
            {
                return Fail(output.Stderr[3..].Trim(), SubmissionStatus.CompilationError, wallClockMs);
            }

            // run.sh reports the actual program run time (excluding compile/startup overhead)
            // via a "__EXEC_MS__:<ms>" sentinel on stderr. Use it for the time-limit check so
            // compiled languages aren't penalised for compilation/runtime startup. Fall back to
            // wall-clock time if the marker is missing.
            var (execMs, stderr) = ExtractExecTime(output.Stderr, wallClockMs);

            _logger.LogInformation("Container {ShortId} exited {Exit} — run {RunMs}ms (wall {WallMs}ms)",
                containerId[..12], exitCode, execMs, wallClockMs);

            // Execution time limit (the program itself ran longer than the problem limit).
            if (execMs > timeLimit)
            {
                return Fail("Time limit exceeded", SubmissionStatus.TimeLimitExceeded, execMs);
            }

            if (exitCode != 0)
            {
                return Fail(stderr.Trim(), SubmissionStatus.RuntimeError, execMs);
            }

            return new ExecutionResult(
                Success: true,
                Output: output.Stdout.TrimEnd(),
                Error: null,
                ExecutionTime: execMs,
                MemoryUsed: null,
                Status: SubmissionStatus.Accepted
            );
        }
        finally
        {
            await TryRemoveContainerAsync(containerId);
            await TryRemoveVolumeAsync(volumeName);
        }
    }

    private const string ExecTimeMarker = "__EXEC_MS__:";

    // Extracts the "__EXEC_MS__:<ms>" sentinel that run.sh writes to stderr and returns the
    // measured run time along with the stderr text stripped of that marker line. Falls back to
    // the supplied wall-clock value when the marker is absent.
    private static (int ExecMs, string Stderr) ExtractExecTime(string stderr, int fallbackMs)
    {
        if (string.IsNullOrEmpty(stderr))
        {
            return (fallbackMs, stderr ?? string.Empty);
        }

        var idx = stderr.LastIndexOf(ExecTimeMarker, StringComparison.Ordinal);
        if (idx < 0)
        {
            return (fallbackMs, stderr);
        }

        var valueStart = idx + ExecTimeMarker.Length;
        var lineEnd = stderr.IndexOf('\n', valueStart);
        var valueText = (lineEnd >= 0 ? stderr[valueStart..lineEnd] : stderr[valueStart..]).Trim();

        var execMs = int.TryParse(valueText, out var ms) ? ms : fallbackMs;

        var removeEnd = lineEnd >= 0 ? lineEnd + 1 : stderr.Length;
        var cleaned = stderr.Remove(idx, removeEnd - idx);

        return (execMs, cleaned);
    }

    private static MemoryStream BuildCodeTar(string fileName, string code)
    {
        var ms = new MemoryStream();
        using (var writer = new TarWriter(ms, TarEntryFormat.Pax, leaveOpen: true))
        {
            var codeBytes = Encoding.UTF8.GetBytes(code);
            var entry = new PaxTarEntry(TarEntryType.RegularFile, fileName)
            {
                DataStream = new MemoryStream(codeBytes),
                Mode = UnixFileMode.UserRead | UnixFileMode.UserWrite |
                       UnixFileMode.GroupRead | UnixFileMode.OtherRead
            };
            writer.WriteEntry(entry);
        }
        ms.Position = 0;
        return ms;
    }

    private static MemoryStream BuildInputTar(string fileName, string input)
    {
        var ms = new MemoryStream();
        using (var writer = new TarWriter(ms, TarEntryFormat.Pax, leaveOpen: true))
        {
            var inputBytes = Encoding.UTF8.GetBytes(input);
            var entry = new PaxTarEntry(TarEntryType.RegularFile, fileName)
            {
                DataStream = new MemoryStream(inputBytes),
                Mode = UnixFileMode.UserRead | UnixFileMode.UserWrite |
                       UnixFileMode.GroupRead | UnixFileMode.OtherRead
            };
            writer.WriteEntry(entry);
        }
        ms.Position = 0;
        return ms;
    }

    private async Task TryRemoveContainerAsync(string containerId)
    {
        try
        {
            await _docker.Containers.RemoveContainerAsync(
                containerId,
                new ContainerRemoveParameters { Force = true });
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to remove container {ShortId}", containerId[..12]);
        }
    }

    private async Task TryRemoveVolumeAsync(string volumeName)
    {
        try
        {
            await _docker.Volumes.RemoveAsync(volumeName, force: true);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to remove volume {Volume}", volumeName);
        }
    }

    private static bool CompareOutputs(string? actual, string? expected)
    {
        if (actual == null && expected == null) return true;
        if (actual == null || expected == null) return false;

        // Try to parse expected as JSON array
        if (expected.TrimStart().StartsWith('['))
        {
            try
            {
                var expectedArray = System.Text.Json.JsonSerializer.Deserialize<string[]>(expected);
                if (expectedArray != null)
                {
                    var actualLines = actual.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
                    if (actualLines.Length != expectedArray.Length) return false;
                    for (int i = 0; i < actualLines.Length; i++)
                    {
                        if (actualLines[i].Trim() != expectedArray[i].Trim()) return false;
                    }
                    return true;
                }
            }
            catch
            {
                // Not valid JSON, fall through to string comparison
            }
        }

        // Fallback to simple string comparison
        return actual.Trim() == expected.Trim();
    }

    private static ExecutionResult Fail(string error, SubmissionStatus status, int? execTime = null)
        => new(false, null, error, execTime, null, status);
}
