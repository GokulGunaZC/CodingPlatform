using PlagiarismService.Models;

namespace DefaultPlagiarismService.Services;

public interface IPlagiarismService
{
    Task<PlagiarismReport?> GetReportBySubmissionIdAsync(string submissionId);
    Task AnalyzeSubmissionAsync(string submissionId, string userId, string contestId, string problemId, string code);
    Task<List<PlagiarismReport>> GetReportsByContestAsync(string contestId);
}
