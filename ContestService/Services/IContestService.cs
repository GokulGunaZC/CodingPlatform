using Contracts.Dtos;

namespace DefaultContestService.Services;

public interface IContestService
{
    Task<List<ContestDto>> GetAllContestsAsync();
    Task<ContestDto?> GetContestByIdAsync(string id);
    Task<ContestDto> CreateContestAsync(CreateContestDto request);
    Task<ContestDto> UpdateContestAsync(string id, UpdateContestDto request);
    Task DeleteContestAsync(string id);
    Task JoinContestAsync(string contestId, string userId, string username);
    Task<List<LeaderboardEntryDto>> GetLeaderboardAsync(string contestId);
    Task AddProblemToContestAsync(string contestId, string problemId, int order);
    Task RemoveProblemFromContestAsync(string contestId, string problemId);
}
