namespace CodeExecutionService.Models;

public class TestCaseResult
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string SubmissionId { get; set; } = string.Empty;
    public string TestCaseId { get; set; } = string.Empty;
    public bool Passed { get; set; }
    public string? Output { get; set; }
    public string? ExpectedOutput { get; set; }
    public int? ExecutionTime { get; set; }
    public string? Error { get; set; }
}
