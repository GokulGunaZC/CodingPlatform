using Contracts.Constants;
using Contracts.Events;
using Contracts.Messaging;

namespace PlagiarismService.Events;

public class SubmissionEventConsumer : BackgroundService
{
    private readonly IMessageBus _messageBus;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<SubmissionEventConsumer> _logger;

    public SubmissionEventConsumer(
        IMessageBus messageBus,
        IServiceScopeFactory scopeFactory,
        ILogger<SubmissionEventConsumer> logger)
    {
        _messageBus = messageBus;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await _messageBus.SubscribeAsync<SubmissionCompletedEvent>(
            RabbitMQConstants.SubmissionCompletedRoutingKey,
            async submissionEvent =>
            {
                try
                {
                    _logger.LogInformation("Processing SubmissionCompleted event for submission {SubmissionId}", submissionEvent.SubmissionId);

                    using var scope = _scopeFactory.CreateScope();
                    var plagiarismService = scope.ServiceProvider.GetRequiredService<DefaultPlagiarismService.Services.IPlagiarismService>();

                    // In production, fetch the code from CodeExecutionService
                    var mockCode = "sample code for plagiarism detection";

                    await plagiarismService.AnalyzeSubmissionAsync(
                        submissionEvent.SubmissionId,
                        submissionEvent.UserId,
                        submissionEvent.ContestId,
                        submissionEvent.ProblemId,
                        mockCode
                    );

                    _logger.LogInformation("Successfully analyzed submission {SubmissionId}", submissionEvent.SubmissionId);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing SubmissionCompleted event for submission {SubmissionId}", submissionEvent.SubmissionId);
                }
            },
            stoppingToken
        );

        await _messageBus.SubscribeAsync<AssessmentCompletedEvent>(
            RabbitMQConstants.AssessmentCompletedRoutingKey,
            async assessmentEvent =>
            {
                try
                {
                    _logger.LogInformation(
                        "Assessment {AssessmentId} completed — running batch plagiarism check on {Count} submissions",
                        assessmentEvent.AssessmentId,
                        assessmentEvent.SubmissionIds.Count);

                    using var scope = _scopeFactory.CreateScope();
                    var plagiarismService = scope.ServiceProvider.GetRequiredService<DefaultPlagiarismService.Services.IPlagiarismService>();

                    foreach (var submissionId in assessmentEvent.SubmissionIds)
                    {
                        var mockCode = "assessment submission code";
                        await plagiarismService.AnalyzeSubmissionAsync(
                            submissionId,
                            assessmentEvent.CandidateUserId,
                            assessmentEvent.AssessmentId,
                            "assessment",
                            mockCode
                        );
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error processing AssessmentCompleted event for {AssessmentId}", assessmentEvent.AssessmentId);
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
