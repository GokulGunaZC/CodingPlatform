using Contracts.Constants;
using Contracts.Dtos;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;
using ContestService.Data;
using ContestService.Models;

namespace DefaultContestService.Services;

public class ContestService : IContestService
{
    private readonly ContestDbContext _context;
    private readonly IMessageBus _messageBus;
    private readonly ICacheService _cacheService;

    public ContestService(
        ContestDbContext context,
        IMessageBus messageBus,
        ICacheService cacheService)
    {
        _context = context;
        _messageBus = messageBus;
        _cacheService = cacheService;
    }

    public async Task<List<ContestDto>> GetAllContestsAsync()
    {
        var contests = await _context.Contests.ToListAsync();
        return contests.Select(MapToDto).ToList();
    }

    public async Task<ContestDto?> GetContestByIdAsync(string id)
    {
        var contest = await _context.Contests.FirstOrDefaultAsync(c => c.Id == id);
        if (contest == null)
        {
            return null;
        }

        return MapToDto(contest);
    }

    public async Task<ContestDto> CreateContestAsync(CreateContestDto request)
    {
        var contest = new Contest
        {
            Title = request.Title,
            Description = request.Description,
            StartTime = request.StartTime,
            EndTime = request.StartTime.AddMinutes(request.DurationMinutes),
            DurationMinutes = request.DurationMinutes,
            Status = Contracts.Enums.ContestStatus.Scheduled,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Contests.Add(contest);
        await _context.SaveChangesAsync();

        // Publish contest.created event
        var contestCreatedEvent = new ContestCreatedEvent(
            contest.Id,
            contest.Title,
            contest.StartTime,
            contest.EndTime,
            contest.CreatedAt
        );
        await _messageBus.PublishAsync(contestCreatedEvent, RabbitMQConstants.ContestCreatedRoutingKey);

        return MapToDto(contest);
    }

    public async Task<ContestDto> UpdateContestAsync(string id, UpdateContestDto request)
    {
        var contest = await _context.Contests.FirstOrDefaultAsync(c => c.Id == id);
        if (contest == null)
        {
            throw new KeyNotFoundException("Contest not found");
        }

        if (request.Title != null)
            contest.Title = request.Title;
        if (request.Description != null)
            contest.Description = request.Description;
        if (request.StartTime.HasValue)
        {
            contest.StartTime = request.StartTime.Value;
            contest.EndTime = request.StartTime.Value.AddMinutes(contest.DurationMinutes);
        }
        if (request.DurationMinutes.HasValue)
        {
            contest.DurationMinutes = request.DurationMinutes.Value;
            contest.EndTime = contest.StartTime.AddMinutes(request.DurationMinutes.Value);
        }

        contest.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return MapToDto(contest);
    }

    public async Task DeleteContestAsync(string id)
    {
        var contest = await _context.Contests.FirstOrDefaultAsync(c => c.Id == id);
        if (contest == null)
        {
            throw new KeyNotFoundException("Contest not found");
        }

        _context.Contests.Remove(contest);
        await _context.SaveChangesAsync();
    }

    public async Task JoinContestAsync(string contestId, string userId, string username)
    {
        var existing = await _context.ContestParticipants
            .FirstOrDefaultAsync(cp => cp.ContestId == contestId && cp.UserId == userId);
        
        if (existing != null)
        {
            return; // Already joined
        }

        var participant = new ContestParticipant
        {
            ContestId = contestId,
            UserId = userId,
            Username = username,
            JoinedAt = DateTime.UtcNow
        };

        _context.ContestParticipants.Add(participant);
        await _context.SaveChangesAsync();

        // Publish contest.joined event
        var contestJoinedEvent = new ContestJoinedEvent(contestId, userId, username, participant.JoinedAt);
        await _messageBus.PublishAsync(contestJoinedEvent, RabbitMQConstants.ContestJoinedRoutingKey);
    }

    public async Task<List<LeaderboardEntryDto>> GetLeaderboardAsync(string contestId)
    {
        var cacheKey = CacheKeys.ContestLeaderboard(contestId);
        var cached = await _cacheService.GetAsync<List<LeaderboardEntryDto>>(cacheKey);
        if (cached != null)
        {
            return cached;
        }

        // This is a simplified leaderboard - in production, you'd calculate scores from submissions
        var participants = await _context.ContestParticipants
            .Where(cp => cp.ContestId == contestId)
            .OrderBy(cp => cp.JoinedAt)
            .ToListAsync();

        var leaderboard = participants.Select(p => new LeaderboardEntryDto(
            p.UserId,
            p.Username,
            0, // Score
            0, // Problems solved
            p.JoinedAt
        )).ToList();

        await _cacheService.SetAsync(cacheKey, leaderboard, TimeSpan.FromMinutes(5));
        return leaderboard;
    }

    public async Task AddProblemToContestAsync(string contestId, string problemId, int order)
    {
        var contestProblem = new ContestProblem
        {
            ContestId = contestId,
            ProblemId = problemId,
            Order = order
        };

        _context.ContestProblems.Add(contestProblem);
        await _context.SaveChangesAsync();
    }

    public async Task RemoveProblemFromContestAsync(string contestId, string problemId)
    {
        var contestProblem = await _context.ContestProblems
            .FirstOrDefaultAsync(cp => cp.ContestId == contestId && cp.ProblemId == problemId);
        
        if (contestProblem != null)
        {
            _context.ContestProblems.Remove(contestProblem);
            await _context.SaveChangesAsync();
        }
    }

    private static ContestDto MapToDto(Contest contest)
    {
        return new ContestDto(
            contest.Id,
            contest.Title,
            contest.Description,
            contest.StartTime,
            contest.EndTime,
            contest.Status,
            contest.DurationMinutes,
            contest.CreatedAt,
            contest.UpdatedAt
        );
    }
}
