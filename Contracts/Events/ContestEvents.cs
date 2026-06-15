namespace Contracts.Events;

public record ContestCreatedEvent(
    string ContestId,
    string Title,
    DateTime StartTime,
    DateTime EndTime,
    DateTime CreatedAt
);

public record ContestStartedEvent(
    string ContestId,
    string Title,
    DateTime StartTime
);

public record ContestEndedEvent(
    string ContestId,
    string Title,
    DateTime EndTime
);

public record ContestJoinedEvent(
    string ContestId,
    string UserId,
    string Username,
    DateTime JoinedAt
);

public record ContestLeaderboardUpdatedEvent(
    string ContestId,
    DateTime UpdatedAt
);
