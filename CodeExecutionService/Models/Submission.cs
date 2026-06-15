namespace CodeExecutionService.Models;

public class Submission
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string UserId { get; set; } = string.Empty;
    public string ContestId { get; set; } = string.Empty;
    public string ProblemId { get; set; } = string.Empty;
    public Contracts.Enums.ProgrammingLanguage Language { get; set; }
    public string Code { get; set; } = string.Empty;
    public Contracts.Enums.SubmissionStatus Status { get; set; } = Contracts.Enums.SubmissionStatus.Pending;
    public string? ErrorMessage { get; set; }
    public int? ExecutionTime { get; set; }
    public int? MemoryUsed { get; set; }
    public DateTime SubmittedAt { get; set; } = DateTime.Now;
    public DateTime? CompletedAt { get; set; }
}
