namespace Contracts.Dtos;

public record NotificationDto(
    string Id,
    string UserId,
    string Title,
    string Message,
    string Type,
    DateTime CreatedAt,
    bool IsRead
);

public record CreateNotificationDto(
    string UserId,
    string Title,
    string Message,
    string Type
);
