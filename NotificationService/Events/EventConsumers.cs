using Contracts.Constants;
using Contracts.Dtos;
using Contracts.Events;
using Contracts.Messaging;

namespace NotificationService.Events;

public class EventConsumers : BackgroundService
{
    private readonly IMessageBus _messageBus;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<EventConsumers> _logger;

    public EventConsumers(
        IMessageBus messageBus,
        IServiceScopeFactory scopeFactory,
        ILogger<EventConsumers> logger)
    {
        _messageBus = messageBus;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Subscribe to UserCreatedEvent
        await _messageBus.SubscribeAsync<UserCreatedEvent>(
            RabbitMQConstants.UserCreatedRoutingKey,
            async userCreatedEvent =>
            {
                try
                {
                    using var scope = _scopeFactory.CreateScope();
                    var notificationService = scope.ServiceProvider.GetRequiredService<NotificationService.Services.INotificationService>();

                    await notificationService.CreateNotificationAsync(new CreateNotificationDto(
                        userCreatedEvent.UserId,
                        "Welcome to Coding Platform!",
                        "Your account has been created successfully. Start participating in contests!",
                        "welcome"
                    ));
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing UserCreated event");
                }
            },
            stoppingToken
        );

        // Subscribe to ContestCreatedEvent
        await _messageBus.SubscribeAsync<ContestCreatedEvent>(
            RabbitMQConstants.ContestCreatedRoutingKey,
            async contestCreatedEvent =>
            {
                try
                {
                    // In production, fetch all users and notify them
                    _logger.LogInformation("New contest created: {ContestId}", contestCreatedEvent.ContestId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing ContestCreated event");
                }
            },
            stoppingToken
        );

        // Subscribe to ContestStartedEvent
        await _messageBus.SubscribeAsync<ContestStartedEvent>(
            RabbitMQConstants.ContestStartedRoutingKey,
            async contestStartedEvent =>
            {
                try
                {
                    // In production, fetch participants and notify them
                    _logger.LogInformation("Contest started: {ContestId}", contestStartedEvent.ContestId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing ContestStarted event");
                }
            },
            stoppingToken
        );

        // Subscribe to SubmissionCompletedEvent
        await _messageBus.SubscribeAsync<SubmissionCompletedEvent>(
            RabbitMQConstants.SubmissionCompletedRoutingKey,
            async submissionEvent =>
            {
                try
                {
                    using var scope = _scopeFactory.CreateScope();
                    var notificationService = scope.ServiceProvider.GetRequiredService<NotificationService.Services.INotificationService>();

                    var message = $"Your submission for problem {submissionEvent.ProblemId} has been {submissionEvent.Status}";
                    await notificationService.CreateNotificationAsync(new CreateNotificationDto(
                        submissionEvent.UserId,
                        "Submission Result",
                        message,
                        submissionEvent.Status.ToString()
                    ));
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing SubmissionCompleted event");
                }
            },
            stoppingToken
        );

        // Subscribe to PlagiarismViolationDetectedEvent
        await _messageBus.SubscribeAsync<PlagiarismViolationDetectedEvent>(
            RabbitMQConstants.PlagiarismViolationDetectedRoutingKey,
            async plagiarismEvent =>
            {
                try
                {
                    using var scope = _scopeFactory.CreateScope();
                    var notificationService = scope.ServiceProvider.GetRequiredService<NotificationService.Services.INotificationService>();

                    await notificationService.CreateNotificationAsync(new CreateNotificationDto(
                        plagiarismEvent.UserId,
                        "Plagiarism Warning",
                        $"High similarity ({plagiarismEvent.SimilarityScore:P1}) detected in your submission for problem {plagiarismEvent.ProblemId}",
                        "alert"
                    ));
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing PlagiarismViolationDetected event");
                }
            },
            stoppingToken
        );

        // Subscribe to AssessmentInviteSentEvent
        await _messageBus.SubscribeAsync<AssessmentInviteSentEvent>(
            RabbitMQConstants.AssessmentInviteSentRoutingKey,
            async inviteEvent =>
            {
                try
                {
                    using var scope = _scopeFactory.CreateScope();
                    var emailService = scope.ServiceProvider.GetRequiredService<NotificationService.Services.IEmailService>();

                    var subject = $"You've been invited to: {inviteEvent.AssessmentTitle}";
                    var body = $@"Hello,

You have been invited to take a coding assessment: {inviteEvent.AssessmentTitle}

Time Limit: {inviteEvent.TimeLimitMinutes} minutes
Invite Link: {inviteEvent.InviteLink}

This link is valid until: {inviteEvent.ExpiresAt:yyyy-MM-dd HH:mm} UTC

Good luck!
— CodingPlatform Team";

                    await emailService.SendEmailAsync(inviteEvent.CandidateEmail, subject, body);
                    _logger.LogInformation("Invite email sent to {Email} for assessment {Id}", inviteEvent.CandidateEmail, inviteEvent.AssessmentId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing AssessmentInviteSent event");
                }
            },
            stoppingToken
        );

        // Subscribe to AssessmentSessionStartedEvent
        await _messageBus.SubscribeAsync<AssessmentSessionStartedEvent>(
            RabbitMQConstants.AssessmentSessionStartedRoutingKey,
            async sessionEvent =>
            {
                try
                {
                    _logger.LogInformation("Assessment session started: {SessionId} by {UserId}", sessionEvent.SessionId, sessionEvent.CandidateUserId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing AssessmentSessionStarted event");
                }
            },
            stoppingToken
        );

        // Subscribe to AssessmentCompletedEvent
        await _messageBus.SubscribeAsync<AssessmentCompletedEvent>(
            RabbitMQConstants.AssessmentCompletedRoutingKey,
            async completedEvent =>
            {
                try
                {
                    _logger.LogInformation("Assessment completed: {AssessmentId}, session {SessionId}", completedEvent.AssessmentId, completedEvent.SessionId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing AssessmentCompleted event");
                }
            },
            stoppingToken
        );

        while (!stoppingToken.IsCancellationRequested)
        {
            await Task.Delay(1000, stoppingToken);
        }
    }
}
