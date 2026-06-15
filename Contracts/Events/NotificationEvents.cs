namespace Contracts.Events;

public record NotificationSentEvent(
    string NotificationId,
    string UserId,
    string Type,
    DateTime SentAt
);
