namespace Contracts.Dtos;

public record ContestDto(
    string Id,
    string Title,
    string Description,
    DateTime StartTime,
    DateTime EndTime,
    Contracts.Enums.ContestStatus Status,
    int DurationMinutes,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateContestDto(
    string Title,
    string Description,
    DateTime StartTime,
    int DurationMinutes
);

public record UpdateContestDto(
    string? Title,
    string? Description,
    DateTime? StartTime,
    int? DurationMinutes
);

public record ContestProblemDto(
    string ContestId,
    string ProblemId,
    int Order
);

public record LeaderboardEntryDto(
    string UserId,
    string Username,
    int Score,
    int ProblemsSolved,
    DateTime LastSubmissionTime
);
