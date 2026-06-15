using AdminService.Models.DTOs;

namespace AdminService.Services;

public interface ISessionService
{
    Task<StartSessionResponseDto> StartSessionAsync(string token, string candidateUserId, string candidateEmail);
    Task<SessionStateDto?> GetSessionStateAsync(string sessionId, string candidateUserId);
    Task RecordSubmissionResultAsync(AssessmentSubmitDto dto);
    Task FinishSessionAsync(string sessionId, string candidateUserId);
}
