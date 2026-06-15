using Contracts.Constants;
using Contracts.Events;
using Contracts.Messaging;

namespace UserService.Events;

public class UserEventConsumer : BackgroundService
{
    private readonly IMessageBus _messageBus;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<UserEventConsumer> _logger;

    public UserEventConsumer(
        IMessageBus messageBus,
        IServiceScopeFactory scopeFactory,
        ILogger<UserEventConsumer> logger)
    {
        _messageBus = messageBus;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await _messageBus.SubscribeAsync<UserCreatedEvent>(
            RabbitMQConstants.UserCreatedRoutingKey,
            async userCreatedEvent =>
            {
                try
                {
                    _logger.LogInformation("Processing UserCreated event for user {UserId}", userCreatedEvent.UserId);

                    using var scope = _scopeFactory.CreateScope();
                    var userService = scope.ServiceProvider.GetRequiredService<DefaultUserService.Services.IUserService>();

                    await userService.CreateUserProfileAsync(
                        userCreatedEvent.UserId,
                        userCreatedEvent.Username,
                        userCreatedEvent.Email
                    );
                    _logger.LogInformation("Successfully created user profile for {UserId}", userCreatedEvent.UserId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing UserCreated event for user {UserId}", userCreatedEvent.UserId);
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
