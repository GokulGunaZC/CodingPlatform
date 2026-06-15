using Contracts.Dtos;

namespace NotificationService.Services;

public interface INotificationService
{
    Task<List<NotificationDto>> GetUserNotificationsAsync(string userId);
    Task MarkAsReadAsync(string notificationId);
    Task CreateNotificationAsync(CreateNotificationDto request);
    Task SendRealTimeNotificationAsync(string userId, NotificationDto notification);
}
