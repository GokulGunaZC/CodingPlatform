namespace Contracts.Events;

public record PlagiarismViolationDetectedEvent(
    string SubmissionId,
    string UserId,
    string ContestId,
    string ProblemId,
    double SimilarityScore,
    string? SimilarSubmissionId,
    DateTime DetectedAt
);
