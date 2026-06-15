using Contracts.Constants;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;
using PlagiarismService.Data;
using PlagiarismService.Models;
using DefaultPlagiarismService.Services;

namespace DefaultPlagiarismService.Services;

public class PlagiarismService : IPlagiarismService
{
    private readonly PlagiarismDbContext _context;
    private readonly IMessageBus _messageBus;
    private readonly IPlagiarismDetector _plagiarismDetector;

    public PlagiarismService(
        PlagiarismDbContext context,
        IMessageBus messageBus,
        IPlagiarismDetector plagiarismDetector)
    {
        _context = context;
        _messageBus = messageBus;
        _plagiarismDetector = plagiarismDetector;
    }

    public async Task<PlagiarismReport?> GetReportBySubmissionIdAsync(string submissionId)
    {
        return await _context.PlagiarismReports.FirstOrDefaultAsync(r => r.SubmissionId == submissionId);
    }

    public async Task AnalyzeSubmissionAsync(string submissionId, string userId, string contestId, string problemId, string code)
    {
        // Check if already analyzed
        var existing = await _context.PlagiarismReports.FirstOrDefaultAsync(r => r.SubmissionId == submissionId);
        if (existing != null)
        {
            return;
        }

        var result = await _plagiarismDetector.DetectPlagiarismAsync(code, problemId, contestId);

        var report = new PlagiarismReport
        {
            SubmissionId = submissionId,
            UserId = userId,
            ContestId = contestId,
            ProblemId = problemId,
            SimilarityScore = result.SimilarityScore,
            SimilarSubmissionId = result.SimilarSubmissionId,
            Details = result.Details,
            AnalyzedAt = DateTime.UtcNow
        };

        _context.PlagiarismReports.Add(report);
        await _context.SaveChangesAsync();

        // If high similarity detected, publish event
        if (result.SimilarityScore > 0.7)
        {
            var plagiarismEvent = new PlagiarismViolationDetectedEvent(
                submissionId,
                userId,
                contestId,
                problemId,
                result.SimilarityScore,
                result.SimilarSubmissionId,
                report.AnalyzedAt
            );
            await _messageBus.PublishAsync(plagiarismEvent, RabbitMQConstants.PlagiarismViolationDetectedRoutingKey);
        }
    }

    public async Task<List<PlagiarismReport>> GetReportsByContestAsync(string contestId)
    {
        return await _context.PlagiarismReports
            .Where(r => r.ContestId == contestId)
            .OrderByDescending(r => r.AnalyzedAt)
            .ToListAsync();
    }
}
