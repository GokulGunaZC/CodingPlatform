namespace DefaultPlagiarismService.Services;

public interface IPlagiarismDetector
{
    Task<PlagiarismDetectionResult> DetectPlagiarismAsync(string code, string problemId, string contestId);
}

public record PlagiarismDetectionResult(
    double SimilarityScore,
    string? SimilarSubmissionId,
    string? Details
);
