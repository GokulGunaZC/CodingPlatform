namespace Contracts.Constants;

public static class RabbitMQConstants
{
    public const string ExchangeName = "coding_platform_exchange";
    public const string ExchangeType = "topic";

    // User events
    public const string UserCreatedRoutingKey = "user.created";
    public const string UserProfileUpdatedRoutingKey = "user.profile.updated";

    // Contest events
    public const string ContestCreatedRoutingKey = "contest.created";
    public const string ContestStartedRoutingKey = "contest.started";
    public const string ContestEndedRoutingKey = "contest.ended";
    public const string ContestJoinedRoutingKey = "contest.joined";
    public const string ContestLeaderboardUpdatedRoutingKey = "contest.leaderboard.updated";

    // Submission events
    public const string SubmissionQueuedRoutingKey = "submission.queued";
    public const string SubmissionCompletedRoutingKey = "submission.completed";

    // Plagiarism events
    public const string PlagiarismViolationDetectedRoutingKey = "plagiarism.violation.detected";

    // Notification events
    public const string NotificationSentRoutingKey = "notification.sent";

    // Assessment events
    public const string AssessmentInviteSentRoutingKey = "assessment.invite.sent";
    public const string AssessmentSessionStartedRoutingKey = "assessment.session.started";
    public const string AssessmentCompletedRoutingKey = "assessment.completed";
}
