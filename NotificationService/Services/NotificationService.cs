using Contracts.Constants;
using Contracts.Dtos;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using NotificationService.Data;
using NotificationService.Hubs;
using NotificationService.Models;
using NotificationService.Services;

namespace DefaultNotificationService.Services;

public class NotificationService : INotificationService
{
    private readonly NotificationDbContext _context;
    private readonly IMessageBus _messageBus;
    private readonly IEmailService _emailService;
    private readonly IHubContext<NotificationHub> _hubContext;

    public NotificationService(
        NotificationDbContext context,
        IMessageBus messageBus,
        IEmailService emailService,
        IHubContext<NotificationHub> hubContext)
    {
        _context = context;
        _messageBus = messageBus;
        _emailService = emailService;
        _hubContext = hubContext;
    }

    public async Task<List<NotificationDto>> GetUserNotificationsAsync(string userId)
    {
        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();

        return notifications.Select(MapToDto).ToList();
    }

    public async Task MarkAsReadAsync(string notificationId)
    {
        var notification = await _context.Notifications.FirstOrDefaultAsync(n => n.Id == notificationId);
        if (notification != null)
        {
            notification.IsRead = true;
            await _context.SaveChangesAsync();
        }
    }

    public async Task CreateNotificationAsync(CreateNotificationDto request)
    {
        var notification = new Notification
        {
            UserId = request.UserId,
            Title = request.Title,
            Message = request.Message,
            Type = request.Type,
            CreatedAt = DateTime.UtcNow
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        // Send real-time notification via SignalR
        var notificationDto = MapToDto(notification);
        await SendRealTimeNotificationAsync(request.UserId, notificationDto);

        // Send email for important notifications
        if (request.Type == "alert" || request.Type == "important")
        {
            await _emailService.SendEmailAsync(
                $"{request.UserId}@example.com",
                request.Title,
                request.Message
            );
        }

        // Publish notification.sent event
        var notificationSentEvent = new NotificationSentEvent(
            notification.Id,
            request.UserId,
            request.Type,
            DateTime.UtcNow
        );
        await _messageBus.PublishAsync(notificationSentEvent, RabbitMQConstants.NotificationSentRoutingKey);
    }

    public async Task SendRealTimeNotificationAsync(string userId, NotificationDto notification)
    {
        await _hubContext.Clients.Group($"user_{userId}").SendAsync("ReceiveNotification", notification);
    }

    private static NotificationDto MapToDto(Notification notification)
    {
        return new NotificationDto(
            notification.Id,
            notification.UserId,
            notification.Title,
            notification.Message,
            notification.Type,
            notification.CreatedAt,
            notification.IsRead
        );
    }
}
