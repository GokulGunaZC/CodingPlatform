namespace Contracts.Events;

public record AssessmentInviteSentEvent(
    string AssessmentId,
    string AssessmentTitle,
    string InviteToken,
    string CandidateEmail,
    int TimeLimitMinutes,
    DateTime ExpiresAt,
    string InviteLink
);

public record AssessmentSessionStartedEvent(
    string SessionId,
    string AssessmentId,
    string CandidateUserId,
    string CandidateEmail,
    DateTime StartedAt,
    DateTime ExpiresAt
);

public record AssessmentCompletedEvent(
    string AssessmentId,
    string AssessmentTitle,
    string SessionId,
    string CandidateUserId,
    List<string> SubmissionIds
);
