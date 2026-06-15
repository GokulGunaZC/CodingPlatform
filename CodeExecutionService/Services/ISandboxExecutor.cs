namespace CodeExecutionService.Services;

public interface ISandboxExecutor
{
    Task<ExecutionResult> ExecuteCodeAsync(string code, Contracts.Enums.ProgrammingLanguage language, string input, int timeLimit, int memoryLimit, string? sharedVolumeName = null, bool skipCompile = false);
    Task<List<TestCaseExecutionResult>> ExecuteCodeWithTestCasesAsync(string code, Contracts.Enums.ProgrammingLanguage language, List<TestCaseInput> testCases, int timeLimit, int memoryLimit);
}

public record ExecutionResult(
    bool Success,
    string? Output,
    string? Error,
    int? ExecutionTime,
    int? MemoryUsed,
    Contracts.Enums.SubmissionStatus Status
);

public record TestCaseInput(
    string TestCaseId,
    string Input,
    string ExpectedOutput
);

public record TestCaseExecutionResult(
    string TestCaseId,
    bool Passed,
    string? Output,
    string? ExpectedOutput,
    int? ExecutionTime,
    string? Error,
    Contracts.Enums.SubmissionStatus Status
);
