using AdminService.Data;
using AdminService.Models;
using AdminService.Models.DTOs;
using Contracts.Constants;
using Contracts.Events;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;

namespace AdminService.Services;

public class AssessmentService : IAssessmentService
{
    private readonly AdminDbContext _db;
    private readonly IMessageBus _messageBus;
    private readonly IConfiguration _config;

    public AssessmentService(AdminDbContext db, IMessageBus messageBus, IConfiguration config)
    {
        _db = db;
        _messageBus = messageBus;
        _config = config;
    }

    public async Task<List<AssessmentSummaryDto>> GetAllAsync()
    {
        return await _db.Assessments
            .Include(a => a.Problems)
            .Include(a => a.Invites)
            .Include(a => a.Sessions)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new AssessmentSummaryDto(
                a.Id,
                a.Title,
                a.Description,
                a.TimeLimitMinutes,
                a.StartWindow,
                a.EndWindow,
                a.Problems.Count,
                a.Invites.Count,
                a.Sessions.Count,
                a.CreatedAt
            ))
            .ToListAsync();
    }

    public async Task<AssessmentDetailDto?> GetByIdAsync(string id)
    {
        var a = await _db.Assessments
            .Include(a => a.Problems)
            .FirstOrDefaultAsync(a => a.Id == id);
        if (a == null) return null;
        return MapDetail(a);
    }

    public async Task<AssessmentDetailDto> CreateAsync(string adminId, CreateAssessmentDto dto)
    {
        var assessment = new Assessment
        {
            Title = dto.Title,
            Description = dto.Description,
            TimeLimitMinutes = dto.TimeLimitMinutes,
            StartWindow = dto.StartWindow,
            EndWindow = dto.EndWindow,
            CreatedByAdminId = adminId,
            Problems = dto.Problems.Select(p => new AssessmentProblem
            {
                ProblemId = p.ProblemId,
                Order = p.Order,
                MaxScore = p.MaxScore
            }).ToList()
        };
        _db.Assessments.Add(assessment);
        await _db.SaveChangesAsync();
        return MapDetail(assessment);
    }

    public async Task<AssessmentDetailDto?> UpdateAsync(string id, UpdateAssessmentDto dto)
    {
        var assessment = await _db.Assessments.Include(a => a.Problems).FirstOrDefaultAsync(a => a.Id == id);
        if (assessment == null) return null;

        if (dto.Title != null) assessment.Title = dto.Title;
        if (dto.Description != null) assessment.Description = dto.Description;
        if (dto.TimeLimitMinutes.HasValue) assessment.TimeLimitMinutes = dto.TimeLimitMinutes.Value;
        if (dto.StartWindow.HasValue) assessment.StartWindow = dto.StartWindow;
        if (dto.EndWindow.HasValue) assessment.EndWindow = dto.EndWindow;
        if (dto.Problems != null)
        {
            _db.AssessmentProblems.RemoveRange(assessment.Problems);
            assessment.Problems = dto.Problems.Select(p => new AssessmentProblem
            {
                AssessmentId = assessment.Id,
                ProblemId = p.ProblemId,
                Order = p.Order,
                MaxScore = p.MaxScore
            }).ToList();
        }
        assessment.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return MapDetail(assessment);
    }

    public async Task<InviteResponseDto> SendInviteAsync(string assessmentId, SendInviteDto dto)
    {
        var assessment = await _db.Assessments.FindAsync(assessmentId)
            ?? throw new KeyNotFoundException("Assessment not found");

        var expiresAt = dto.ExpiresAt ?? DateTime.UtcNow.AddDays(7);
        var invite = new AssessmentInvite
        {
            AssessmentId = assessmentId,
            CandidateEmail = dto.CandidateEmail,
            ExpiresAt = expiresAt
        };
        _db.AssessmentInvites.Add(invite);
        await _db.SaveChangesAsync();

        var frontendBase = _config["Frontend:BaseUrl"] ?? "http://localhost:8080";
        var inviteLink = $"{frontendBase}/assessment/join?token={invite.Token}";

        await _messageBus.PublishAsync(
            new AssessmentInviteSentEvent(
                assessmentId,
                assessment.Title,
                invite.Token,
                dto.CandidateEmail,
                assessment.TimeLimitMinutes,
                expiresAt,
                inviteLink
            ),
            RabbitMQConstants.AssessmentInviteSentRoutingKey
        );

        return new InviteResponseDto(invite.Id, invite.Token, invite.CandidateEmail, inviteLink, expiresAt);
    }

    public async Task<List<CandidateResultDto>> GetResultsAsync(string assessmentId)
    {
        var sessions = await _db.CandidateSessions
            .Where(s => s.AssessmentId == assessmentId)
            .Include(s => s.Results)
            .ToListAsync();

        return sessions.Select(s =>
        {
            var totalScore = s.Results.Sum(r => r.Score);
            var solved = s.Results.Count(r => r.Verdict == "Accepted");
            return new CandidateResultDto(
                s.Id,
                s.CandidateUserId,
                s.CandidateEmail,
                s.Status.ToString(),
                s.StartedAt,
                s.EndedAt,
                totalScore,
                solved,
                s.Results.Select(r => new ProblemResultDto(
                    r.ProblemId,
                    r.SubmissionId,
                    r.Score,
                    r.Verdict,
                    r.HasPlagiarismFlag
                )).ToList()
            );
        }).ToList();
    }

    private static AssessmentDetailDto MapDetail(Assessment a) => new(
        a.Id,
        a.Title,
        a.Description,
        a.TimeLimitMinutes,
        a.StartWindow,
        a.EndWindow,
        a.Problems.OrderBy(p => p.Order).Select(p => new AssessmentProblemItemDto(p.ProblemId, p.Order, p.MaxScore)).ToList(),
        a.CreatedAt
    );
}
