namespace AdminService.Models;

public class Assessment
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int TimeLimitMinutes { get; set; } = 60;
    public DateTime? StartWindow { get; set; }
    public DateTime? EndWindow { get; set; }
    public string CreatedByAdminId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<AssessmentProblem> Problems { get; set; } = new List<AssessmentProblem>();
    public ICollection<AssessmentInvite> Invites { get; set; } = new List<AssessmentInvite>();
    public ICollection<CandidateSession> Sessions { get; set; } = new List<CandidateSession>();
}

public class AssessmentProblem
{
    public int Id { get; set; }
    public string AssessmentId { get; set; } = string.Empty;
    public string ProblemId { get; set; } = string.Empty;
    public int Order { get; set; }
    public int MaxScore { get; set; } = 100;

    public Assessment Assessment { get; set; } = null!;
}
