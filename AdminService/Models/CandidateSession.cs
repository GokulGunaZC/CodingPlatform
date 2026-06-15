namespace AdminService.Models;

public enum SessionStatus
{
    NotStarted = 0,
    InProgress = 1,
    Completed = 2,
    Expired = 3
}

public class CandidateSession
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string AssessmentId { get; set; } = string.Empty;
    public string InviteToken { get; set; } = string.Empty;
    public string CandidateUserId { get; set; } = string.Empty;
    public string CandidateEmail { get; set; } = string.Empty;
    public SessionStatus Status { get; set; } = SessionStatus.NotStarted;
    public DateTime? StartedAt { get; set; }
    public DateTime? EndedAt { get; set; }
    public DateTime? ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Assessment Assessment { get; set; } = null!;
    public ICollection<AssessmentResult> Results { get; set; } = new List<AssessmentResult>();
}
