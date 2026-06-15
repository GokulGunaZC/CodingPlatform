using Contracts.Enums;

namespace Contracts.Dtos;

public class SubmissionDto
{
    public SubmissionDto(string id, string userId, string contestId, string problemId, ProgrammingLanguage language, string code, SubmissionStatus status, string? errorMessage, int? executionTime, int? memoryUsed, DateTime submittedAt, DateTime? completedAt)
    {
        Id = id;
        UserId = userId;
        ContestId = contestId;
        ProblemId = problemId;
        Language = language;
        Code = code;
        Status = status;
        ErrorMessage = errorMessage;
        ExecutionTime = executionTime;
        MemoryUsed = memoryUsed;
        SubmittedAt = submittedAt;
        CompletedAt = completedAt;
    }

    public string Id { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string ContestId { get; set; } = string.Empty;
    public string ProblemId { get; set; } = string.Empty;
    public ProgrammingLanguage Language { get; set; }
    public string Code { get; set; } = string.Empty;
    public SubmissionStatus Status { get; set; }
    public string? ErrorMessage { get; set; }
    public int? ExecutionTime { get; set; }
    public int? MemoryUsed { get; set; }
    public DateTime SubmittedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class CreateSubmissionDto
{
    public string UserId { get; set; } = string.Empty;
    public string ContestId { get; set; } = string.Empty;
    public string ProblemId { get; set; } = string.Empty;
    public ProgrammingLanguage Language { get; set; }
    public string Code { get; set; } = string.Empty;
}

public class SubmissionResultDto
{
    public SubmissionResultDto(string id, SubmissionStatus status, string? errorMessage, int? executionTime, int? memoryUsed, List<TestCaseResultDto> testCaseResults)
    {
        Id = id;
        Status = status;
        ErrorMessage = errorMessage;
        ExecutionTime = executionTime;
        MemoryUsed = memoryUsed;
        TestCaseResults = testCaseResults;
    }

    public string Id { get; set; }
    public SubmissionStatus Status { get; set; }
    public string? ErrorMessage { get; set; }
    public int? ExecutionTime { get; set; }
    public int? MemoryUsed { get; set; }
    public List<TestCaseResultDto> TestCaseResults { get; set; }
}

public class TestCaseResultDto
{
    public string TestCaseId { get; set; } = string.Empty;
    public bool Passed { get; set; }
    public string? Output { get; set; }
    public string? ExpectedOutput { get; set; }
    public int? ExecutionTime { get; set; }
    public string? Error { get; set; }
}

public class RunCodeDto
{
    public string Code { get; set; } = string.Empty;
    public ProgrammingLanguage Language { get; set; }
    public string CustomInput { get; set; } = string.Empty;
}

public class RunCodeResultDto
{
    public string Output { get; set; } = string.Empty;
    public string? Error { get; set; }
    public int? ExecutionTime { get; set; }
    public int? MemoryUsed { get; set; }
    public SubmissionStatus Status { get; set; }
}
