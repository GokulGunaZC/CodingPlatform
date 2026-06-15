namespace AdminService.Models;

public class AssessmentResult
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string SessionId { get; set; } = string.Empty;
    public string ProblemId { get; set; } = string.Empty;
    public string? SubmissionId { get; set; }
    public int Score { get; set; } = 0;
    public string Verdict { get; set; } = string.Empty;
    public bool HasPlagiarismFlag { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public CandidateSession Session { get; set; } = null!;
}
