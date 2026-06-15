using Contracts.Constants;
using Contracts.Dtos;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;
using CodeExecutionService.Data;
using CodeExecutionService.Models;
using System.Net.Http.Json;
using System.Text.Json;

namespace CodeExecutionService.Services;

public class SubmissionService : ISubmissionService
{
    private readonly SubmissionDbContext _context;
    private readonly IMessageBus _messageBus;
    private readonly ISandboxExecutor _sandboxExecutor;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IHttpClientFactory _httpClientFactory;

    public SubmissionService(
        SubmissionDbContext context,
        IMessageBus messageBus,
        ISandboxExecutor sandboxExecutor,
        IServiceScopeFactory scopeFactory,
        IHttpClientFactory httpClientFactory)
    {
        _context = context;
        _messageBus = messageBus;
        _sandboxExecutor = sandboxExecutor;
        _scopeFactory = scopeFactory;
        _httpClientFactory = httpClientFactory;
    }

    public async Task<SubmissionDto> CreateSubmissionAsync(CreateSubmissionDto request)
    {
        var submission = new Submission
        {
            UserId = request.UserId,
            ContestId = request.ContestId,
            ProblemId = request.ProblemId,
            Language = request.Language,
            Code = request.Code,
            Status = Contracts.Enums.SubmissionStatus.Queued,
            SubmittedAt = DateTime.UtcNow
        };

        _context.Submissions.Add(submission);
        await _context.SaveChangesAsync();

        // Publish submission.queued event
        var submissionQueuedEvent = new SubmissionQueuedEvent(
            submission.Id,
            submission.UserId,
            submission.ContestId,
            submission.ProblemId,
            submission.Language,
            DateTime.UtcNow
        );
        await _messageBus.PublishAsync(submissionQueuedEvent, RabbitMQConstants.SubmissionQueuedRoutingKey);

        // Process submission asynchronously with proper scope
        _ = Task.Run(async () => await ProcessSubmissionWithScopeAsync(submission.Id));

        return MapToDto(submission);
    }

    public async Task<SubmissionDto?> GetSubmissionByIdAsync(string id)
    {
        var submission = await _context.Submissions.FirstOrDefaultAsync(s => s.Id == id);
        if (submission == null)
        {
            return null;
        }

        return MapToDto(submission);
    }

    public async Task<SubmissionResultDto> GetSubmissionResultAsync(string id)
    {
        var submission = await _context.Submissions.FirstOrDefaultAsync(s => s.Id == id);
        if (submission == null)
        {
            throw new KeyNotFoundException("Submission not found");
        }

        var testCaseResults = await _context.TestCaseResults
            .Where(tcr => tcr.SubmissionId == id)
            .Select(tcr => new Contracts.Dtos.TestCaseResultDto
            {
                TestCaseId = tcr.TestCaseId,
                Passed = tcr.Passed,
                Output = tcr.Output,
                ExpectedOutput = tcr.ExpectedOutput,
                ExecutionTime = tcr.ExecutionTime,
                Error = tcr.Error
            })
            .ToListAsync();

        return new SubmissionResultDto(
            submission.Id,
            submission.Status,
            submission.ErrorMessage,
            submission.ExecutionTime,
            submission.MemoryUsed,
            testCaseResults
        );
    }

    public async Task<List<SubmissionDto>> GetSubmissionsByProblemAsync(string problemId, string userId)
    {
        var submissions = await _context.Submissions
            .Where(s => s.ProblemId == problemId && s.UserId == userId)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();

        return submissions.Select(MapToDto).ToList();
    }

    public async Task<List<SubmissionDto>> GetSubmissionsByUserAsync(string userId)
    {
        var submissions = await _context.Submissions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();

        return submissions.Select(MapToDto).ToList();
    }

    private async Task ProcessSubmissionWithScopeAsync(string submissionId)
    {
        using var scope = _scopeFactory.CreateScope();
        var submissionService = scope.ServiceProvider.GetRequiredService<ISubmissionService>();
        await submissionService.ProcessSubmissionAsync(submissionId);
    }

    public async Task ProcessSubmissionAsync(string submissionId)
    {
        var submission = await _context.Submissions.FirstOrDefaultAsync(s => s.Id == submissionId);
        if (submission == null)
        {
            return;
        }

        try
        {
            submission.Status = Contracts.Enums.SubmissionStatus.Running;
            await _context.SaveChangesAsync();

            // Fetch problem details and test cases from ProblemService
            var httpClient = _httpClientFactory.CreateClient();
            var problemServiceUrl = "http://localhost:5169"; // ProblemService port
            var testCasesResponse = await httpClient.GetAsync($"{problemServiceUrl}/api/problem/{submission.ProblemId}/testcases");
            
            if (!testCasesResponse.IsSuccessStatusCode)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.RuntimeError;
                submission.ErrorMessage = "Failed to fetch test cases from ProblemService";
                submission.CompletedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                return;
            }

            var testCasesJson = await testCasesResponse.Content.ReadAsStringAsync();
            var testCases = JsonSerializer.Deserialize<List<TestCaseDto>>(testCasesJson, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (testCases == null || testCases.Count == 0)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.RuntimeError;
                submission.ErrorMessage = "No test cases found for this problem";
                submission.CompletedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                return;
            }

            // Fetch problem to get time and memory limits
            var problemResponse = await httpClient.GetAsync($"{problemServiceUrl}/api/problem/{submission.ProblemId}");
            if (!problemResponse.IsSuccessStatusCode)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.RuntimeError;
                submission.ErrorMessage = "Failed to fetch problem details from ProblemService";
                submission.CompletedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                return;
            }

            var problemJson = await problemResponse.Content.ReadAsStringAsync();
            var problem = JsonSerializer.Deserialize<ProblemDto>(problemJson, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            var timeLimit = problem?.TimeLimit ?? 1000;
            var memoryLimit = problem?.MemoryLimit ?? 256;

            // Execute code against all test cases
            var testCaseInputs = testCases.Select(tc => new TestCaseInput(
                tc.Id,
                tc.Input,
                tc.Output
            )).ToList();

            var executionResults = await _sandboxExecutor.ExecuteCodeWithTestCasesAsync(
                submission.Code,
                submission.Language,
                testCaseInputs,
                timeLimit,
                memoryLimit
            );

            // Store test case results
            foreach (var result in executionResults)
            {
                var testCaseResult = new TestCaseResult
                {
                    SubmissionId = submission.Id,
                    TestCaseId = result.TestCaseId,
                    Passed = result.Passed,
                    Output = result.Output,
                    ExpectedOutput = result.ExpectedOutput,
                    ExecutionTime = result.ExecutionTime,
                    Error = result.Error
                };
                _context.TestCaseResults.Add(testCaseResult);
            }

            // Determine overall submission status
            var allPassed = executionResults.All(r => r.Passed);
            var hasCompilationError = executionResults.Any(r => r.Status == Contracts.Enums.SubmissionStatus.CompilationError);
            var hasRuntimeError = executionResults.Any(r => r.Status == Contracts.Enums.SubmissionStatus.RuntimeError);
            var hasTLE = executionResults.Any(r => r.Status == Contracts.Enums.SubmissionStatus.TimeLimitExceeded);
            var hasMLE = executionResults.Any(r => r.Status == Contracts.Enums.SubmissionStatus.MemoryLimitExceeded);

            if (hasCompilationError)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.CompilationError;
                submission.ErrorMessage = executionResults.First(r => r.Status == Contracts.Enums.SubmissionStatus.CompilationError).Error;
            }
            else if (hasRuntimeError)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.RuntimeError;
                submission.ErrorMessage = executionResults.First(r => r.Status == Contracts.Enums.SubmissionStatus.RuntimeError).Error;
            }
            else if (hasTLE)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.TimeLimitExceeded;
            }
            else if (hasMLE)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.MemoryLimitExceeded;
            }
            else if (allPassed)
            {
                submission.Status = Contracts.Enums.SubmissionStatus.Accepted;
            }
            else
            {
                submission.Status = Contracts.Enums.SubmissionStatus.WrongAnswer;
            }

            submission.ExecutionTime = executionResults.Sum(r => r.ExecutionTime ?? 0);
            submission.MemoryUsed = executionResults.Max(r => r.ExecutionTime ?? 0); // Use max execution time as proxy
            submission.CompletedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Publish submission.completed event
            var submissionCompletedEvent = new SubmissionCompletedEvent(
                submission.Id,
                submission.UserId,
                submission.ContestId,
                submission.ProblemId,
                submission.Status,
                submission.ExecutionTime,
                submission.MemoryUsed,
                submission.CompletedAt ?? DateTime.UtcNow
            );
            await _messageBus.PublishAsync(submissionCompletedEvent, RabbitMQConstants.SubmissionCompletedRoutingKey);
        }
        catch (Exception ex)
        {
            submission.Status = Contracts.Enums.SubmissionStatus.RuntimeError;
            submission.ErrorMessage = ex.Message;
            submission.CompletedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }
    }

    private static SubmissionDto MapToDto(Submission submission)
    {
        return new SubmissionDto(
            submission.Id,
            submission.UserId,
            submission.ContestId,
            submission.ProblemId,
            submission.Language,
            submission.Code,
            submission.Status,
            submission.ErrorMessage,
            submission.ExecutionTime,
            submission.MemoryUsed,
            submission.SubmittedAt,
            submission.CompletedAt
        );
    }
}
