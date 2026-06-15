namespace PlagiarismService.Models;

public class PlagiarismReport
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string SubmissionId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string ContestId { get; set; } = string.Empty;
    public string ProblemId { get; set; } = string.Empty;
    public double SimilarityScore { get; set; }
    public string? SimilarSubmissionId { get; set; }
    public string? Details { get; set; }
    public DateTime AnalyzedAt { get; set; } = DateTime.UtcNow;
}
