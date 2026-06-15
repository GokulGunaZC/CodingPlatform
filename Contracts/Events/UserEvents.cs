namespace Contracts.Events;

public record UserCreatedEvent(
    string UserId,
    string Username,
    string Email,
    DateTime CreatedAt
);

public record UserProfileUpdatedEvent(
    string UserId,
    string Username,
    DateTime UpdatedAt
);
