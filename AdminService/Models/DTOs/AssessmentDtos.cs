namespace AdminService.Models.DTOs;

public record CreateAssessmentDto(
    string Title,
    string Description,
    int TimeLimitMinutes,
    DateTime? StartWindow,
    DateTime? EndWindow,
    List<AssessmentProblemDto> Problems
);

public record AssessmentProblemDto(
    string ProblemId,
    int Order,
    int MaxScore
);

public record UpdateAssessmentDto(
    string? Title,
    string? Description,
    int? TimeLimitMinutes,
    DateTime? StartWindow,
    DateTime? EndWindow,
    List<AssessmentProblemDto>? Problems
);

public record AssessmentSummaryDto(
    string Id,
    string Title,
    string Description,
    int TimeLimitMinutes,
    DateTime? StartWindow,
    DateTime? EndWindow,
    int TotalProblems,
    int TotalInvites,
    int TotalSessions,
    DateTime CreatedAt
);

public record AssessmentDetailDto(
    string Id,
    string Title,
    string Description,
    int TimeLimitMinutes,
    DateTime? StartWindow,
    DateTime? EndWindow,
    List<AssessmentProblemItemDto> Problems,
    DateTime CreatedAt
);

public record AssessmentProblemItemDto(
    string ProblemId,
    int Order,
    int MaxScore
);

public record SendInviteDto(
    string CandidateEmail,
    DateTime? ExpiresAt
);

public record InviteResponseDto(
    string InviteId,
    string Token,
    string CandidateEmail,
    string InviteLink,
    DateTime ExpiresAt
);

public record CandidateResultDto(
    string SessionId,
    string CandidateUserId,
    string CandidateEmail,
    string Status,
    DateTime? StartedAt,
    DateTime? EndedAt,
    int TotalScore,
    int ProblemsSolved,
    List<ProblemResultDto> ProblemResults
);

public record ProblemResultDto(
    string ProblemId,
    string? SubmissionId,
    int Score,
    string Verdict,
    bool HasPlagiarismFlag
);

public record SessionStateDto(
    string SessionId,
    string AssessmentId,
    string AssessmentTitle,
    string Status,
    int TimeLimitMinutes,
    DateTime? StartedAt,
    DateTime? ExpiresAt,
    int SecondsRemaining,
    List<AssessmentProblemItemDto> Problems
);

public record StartSessionResponseDto(
    string SessionId,
    string AssessmentTitle,
    int TimeLimitMinutes,
    DateTime ExpiresAt,
    List<AssessmentProblemItemDto> Problems
);

public record AssessmentSubmitDto(
    string SessionId,
    string ProblemId,
    string SubmissionId,
    int Score,
    string Verdict
);
