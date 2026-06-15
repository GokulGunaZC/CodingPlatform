using Contracts.Dtos;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using NotificationService.Hubs;
using NotificationService.Services;

namespace NotificationService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class NotificationController : ControllerBase
{
    private readonly INotificationService _notificationService;
    private readonly IValidator<CreateNotificationDto> _createNotificationValidator;

    public NotificationController(
        INotificationService notificationService,
        IValidator<CreateNotificationDto> createNotificationValidator)
    {
        _notificationService = notificationService;
        _createNotificationValidator = createNotificationValidator;
    }

    [HttpGet("user/{userId}")]
    public async Task<ActionResult<List<NotificationDto>>> GetUserNotifications(string userId)
    {
        var notifications = await _notificationService.GetUserNotificationsAsync(userId);
        return Ok(notifications);
    }

    [HttpPost]
    public async Task<ActionResult> CreateNotification([FromBody] CreateNotificationDto request)
    {
        var validationResult = await _createNotificationValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        await _notificationService.CreateNotificationAsync(request);
        return Ok();
    }

    [HttpPut("{id}/read")]
    public async Task<ActionResult> MarkAsRead(string id)
    {
        await _notificationService.MarkAsReadAsync(id);
        return Ok();
    }
}
