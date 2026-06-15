using CodeExecutionService.Services;
using Contracts.Enums;

namespace CodeExecutionService.Services;

public class MockSandboxExecutor : ISandboxExecutor
{
    public async Task<ExecutionResult> ExecuteCodeAsync(string code, Contracts.Enums.ProgrammingLanguage language, string input, int timeLimit, int memoryLimit, string? sharedVolumeName = null, bool skipCompile = false)
    {
       
        await Task.Delay(100); 

       
        if (code.Contains("error", StringComparison.OrdinalIgnoreCase))
        {
            return new ExecutionResult(
                false,
                null,
                "Runtime error",
                null,
                null,
                Contracts.Enums.SubmissionStatus.RuntimeError
            );
        }

        if (code.Contains("timeout", StringComparison.OrdinalIgnoreCase))
        {
            return new ExecutionResult(
                false,
                null,
                "Time limit exceeded",
                null,
                null,
                Contracts.Enums.SubmissionStatus.TimeLimitExceeded
            );
        }

        
        return new ExecutionResult(
            true,
            "42",
            null,
            100,
            64,
            Contracts.Enums.SubmissionStatus.Accepted
        );
    }

    public Task<List<TestCaseExecutionResult>> ExecuteCodeWithTestCasesAsync(string code, ProgrammingLanguage language, List<TestCaseInput> testCases, int timeLimit, int memoryLimit)
    {
        throw new NotImplementedException();
    }
}
