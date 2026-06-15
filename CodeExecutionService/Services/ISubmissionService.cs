using Contracts.Dtos;

namespace CodeExecutionService.Services;

public interface ISubmissionService
{
    Task<SubmissionDto> CreateSubmissionAsync(CreateSubmissionDto request);
    Task<SubmissionDto?> GetSubmissionByIdAsync(string id);
    Task<SubmissionResultDto> GetSubmissionResultAsync(string id);
    Task ProcessSubmissionAsync(string submissionId);
    Task<List<SubmissionDto>> GetSubmissionsByProblemAsync(string problemId, string userId);
    Task<List<SubmissionDto>> GetSubmissionsByUserAsync(string userId);
}
