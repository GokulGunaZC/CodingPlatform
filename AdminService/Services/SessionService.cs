using AdminService.Data;
using AdminService.Models;
using AdminService.Models.DTOs;
using Contracts.Constants;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;

namespace AdminService.Services;

public class SessionService : ISessionService
{
    private readonly AdminDbContext _db;
    private readonly IMessageBus _messageBus;

    public SessionService(AdminDbContext db, IMessageBus messageBus)
    {
        _db = db;
        _messageBus = messageBus;
    }

    public async Task<StartSessionResponseDto> StartSessionAsync(string token, string candidateUserId, string candidateEmail)
    {
        var invite = await _db.AssessmentInvites
            .Include(i => i.Assessment)
            .ThenInclude(a => a.Problems)
            .FirstOrDefaultAsync(i => i.Token == token)
            ?? throw new KeyNotFoundException("Invalid invite token");

        if (invite.ExpiresAt < DateTime.UtcNow)
            throw new InvalidOperationException("This invite has expired");

        var existing = await _db.CandidateSessions
            .FirstOrDefaultAsync(s => s.InviteToken == token && s.CandidateUserId == candidateUserId);
        if (existing != null)
        {
            // Auto-expire an in-progress session whose time window has elapsed.
            if (existing.Status == SessionStatus.InProgress &&
                existing.ExpiresAt.HasValue && existing.ExpiresAt < DateTime.UtcNow)
            {
                existing.Status = SessionStatus.Expired;
                existing.EndedAt = DateTime.UtcNow;
                await _db.SaveChangesAsync();
            }

            switch (existing.Status)
            {
                case SessionStatus.InProgress:
                    // Resume the live session instead of failing.
                    return BuildStartResponse(existing, invite.Assessment);

                case SessionStatus.NotStarted:
                    // Stale placeholder — discard and create a fresh session below.
                    _db.CandidateSessions.Remove(existing);
                    await _db.SaveChangesAsync();
                    break;

                case SessionStatus.Completed:
                    throw new InvalidOperationException("This assessment has already been completed");

                case SessionStatus.Expired:
                    throw new InvalidOperationException("This assessment session has expired");
            }
        }
        else if (invite.IsUsed)
        {
            // Invite consumed but no session exists for this candidate — treat as invalid.
            throw new InvalidOperationException("This invite has already been used");
        }

        var expiresAt = DateTime.UtcNow.AddMinutes(invite.Assessment.TimeLimitMinutes);
        var session = new CandidateSession
        {
            AssessmentId = invite.AssessmentId,
            InviteToken = token,
            CandidateUserId = candidateUserId,
            CandidateEmail = candidateEmail,
            Status = SessionStatus.InProgress,
            StartedAt = DateTime.UtcNow,
            ExpiresAt = expiresAt
        };

        invite.IsUsed = true;
        _db.CandidateSessions.Add(session);
        await _db.SaveChangesAsync();

        await _messageBus.PublishAsync(
            new AssessmentSessionStartedEvent(
                session.Id,
                invite.AssessmentId,
                candidateUserId,
                candidateEmail,
                session.StartedAt!.Value,
                expiresAt
            ),
            RabbitMQConstants.AssessmentSessionStartedRoutingKey
        );

        return BuildStartResponse(session, invite.Assessment);
    }

    private static StartSessionResponseDto BuildStartResponse(CandidateSession session, Assessment assessment)
    {
        var problems = assessment.Problems
            .OrderBy(p => p.Order)
            .Select(p => new AssessmentProblemItemDto(p.ProblemId, p.Order, p.MaxScore))
            .ToList();

        var expiresAt = DateTime.SpecifyKind(
            session.ExpiresAt ?? DateTime.UtcNow.AddMinutes(assessment.TimeLimitMinutes),
            DateTimeKind.Utc);
        return new StartSessionResponseDto(
            session.Id,
            assessment.Title,
            assessment.TimeLimitMinutes,
            expiresAt,
            problems
        );
    }

    public async Task<SessionStateDto?> GetSessionStateAsync(string sessionId, string candidateUserId)
    {
        var session = await _db.CandidateSessions
            .Include(s => s.Assessment)
            .ThenInclude(a => a.Problems)
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.CandidateUserId == candidateUserId);
        if (session == null) return null;

        if (session.Status == SessionStatus.InProgress && session.ExpiresAt.HasValue && session.ExpiresAt < DateTime.UtcNow)
        {
            session.Status = SessionStatus.Expired;
            session.EndedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
        }

        var secondsRemaining = session.ExpiresAt.HasValue
            ? Math.Max(0, (int)(session.ExpiresAt.Value - DateTime.UtcNow).TotalSeconds)
            : 0;

        var problems = session.Assessment.Problems
            .OrderBy(p => p.Order)
            .Select(p => new AssessmentProblemItemDto(p.ProblemId, p.Order, p.MaxScore))
            .ToList();

        return new SessionStateDto(
            session.Id,
            session.AssessmentId,
            session.Assessment.Title,
            session.Status.ToString(),
            session.Assessment.TimeLimitMinutes,
            session.StartedAt.HasValue ? DateTime.SpecifyKind(session.StartedAt.Value, DateTimeKind.Utc) : null,
            session.ExpiresAt.HasValue ? DateTime.SpecifyKind(session.ExpiresAt.Value, DateTimeKind.Utc) : null,
            secondsRemaining,
            problems
        );
    }

    public async Task RecordSubmissionResultAsync(AssessmentSubmitDto dto)
    {
        var session = await _db.CandidateSessions.FindAsync(dto.SessionId)
            ?? throw new KeyNotFoundException("Session not found");

        if (session.Status == SessionStatus.Expired || (session.ExpiresAt.HasValue && session.ExpiresAt < DateTime.UtcNow))
            throw new InvalidOperationException("Assessment session has expired");

        if (session.Status != SessionStatus.InProgress)
            throw new InvalidOperationException("Session is not in progress");

        var existing = await _db.AssessmentResults
            .FirstOrDefaultAsync(r => r.SessionId == dto.SessionId && r.ProblemId == dto.ProblemId);

        if (existing != null)
        {
            existing.SubmissionId = dto.SubmissionId;
            existing.Score = dto.Score;
            existing.Verdict = dto.Verdict;
        }
        else
        {
            _db.AssessmentResults.Add(new AssessmentResult
            {
                SessionId = dto.SessionId,
                ProblemId = dto.ProblemId,
                SubmissionId = dto.SubmissionId,
                Score = dto.Score,
                Verdict = dto.Verdict
            });
        }
        await _db.SaveChangesAsync();
    }

    public async Task FinishSessionAsync(string sessionId, string candidateUserId)
    {
        var session = await _db.CandidateSessions
            .Include(s => s.Results)
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.CandidateUserId == candidateUserId)
            ?? throw new KeyNotFoundException("Session not found");

        if (session.Status == SessionStatus.Completed)
            return;

        session.Status = SessionStatus.Completed;
        session.EndedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        var assessment = await _db.Assessments.FindAsync(session.AssessmentId);
        await _messageBus.PublishAsync(
            new AssessmentCompletedEvent(
                session.AssessmentId,
                assessment?.Title ?? string.Empty,
                session.Id,
                candidateUserId,
                session.Results.Where(r => r.SubmissionId != null).Select(r => r.SubmissionId!).ToList()
            ),
            RabbitMQConstants.AssessmentCompletedRoutingKey
        );
    }
}
