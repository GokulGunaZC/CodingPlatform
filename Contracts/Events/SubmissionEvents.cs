namespace Contracts.Events;

public record SubmissionQueuedEvent(
    string SubmissionId,
    string UserId,
    string ContestId,
    string ProblemId,
    Contracts.Enums.ProgrammingLanguage Language,
    DateTime QueuedAt
);

public record SubmissionCompletedEvent(
    string SubmissionId,
    string UserId,
    string ContestId,
    string ProblemId,
    Contracts.Enums.SubmissionStatus Status,
    int? ExecutionTime,
    int? MemoryUsed,
    DateTime CompletedAt
);
