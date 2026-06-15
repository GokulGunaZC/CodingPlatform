namespace AdminService.Models;

public class AssessmentInvite
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string AssessmentId { get; set; } = string.Empty;
    public string Token { get; set; } = Guid.NewGuid().ToString();
    public string CandidateEmail { get; set; } = string.Empty;
    public bool IsUsed { get; set; } = false;
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Assessment Assessment { get; set; } = null!;
}
