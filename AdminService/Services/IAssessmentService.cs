using AdminService.Models.DTOs;

namespace AdminService.Services;

public interface IAssessmentService
{
    Task<List<AssessmentSummaryDto>> GetAllAsync();
    Task<AssessmentDetailDto?> GetByIdAsync(string id);
    Task<AssessmentDetailDto> CreateAsync(string adminId, CreateAssessmentDto dto);
    Task<AssessmentDetailDto?> UpdateAsync(string id, UpdateAssessmentDto dto);
    Task<InviteResponseDto> SendInviteAsync(string assessmentId, SendInviteDto dto);
    Task<List<CandidateResultDto>> GetResultsAsync(string assessmentId);
}
