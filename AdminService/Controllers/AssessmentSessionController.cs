using AdminService.Data;
using AdminService.Models.DTOs;
using AdminService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace AdminService.Controllers;

[ApiController]
[Route("api/assessment")]
[Authorize]
public class AssessmentSessionController : ControllerBase
{
    private readonly ISessionService _sessionService;

    public AssessmentSessionController(ISessionService sessionService)
    {
        _sessionService = sessionService;
    }

    [HttpPost("start")]
    public async Task<ActionResult<StartSessionResponseDto>> Start([FromQuery] string token)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var email = User.FindFirst(ClaimTypes.Email)?.Value;

        if (string.IsNullOrEmpty(userId) || string.IsNullOrEmpty(email))
            return Unauthorized();

        try
        {
            var result = await _sessionService.StartSessionAsync(token, userId, email);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("session/{sessionId}")]
    public async Task<ActionResult<SessionStateDto>> GetSession(string sessionId)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var result = await _sessionService.GetSessionStateAsync(sessionId, userId);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPost("submit")]
    public async Task<IActionResult> RecordSubmission([FromBody] AssessmentSubmitDto dto)
    {
        try
        {
            await _sessionService.RecordSubmissionResultAsync(dto);
            return Ok(new { message = "Submission recorded" });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return StatusCode(403, ex.Message);
        }
    }

    [HttpPost("finish/{sessionId}")]
    public async Task<IActionResult> Finish(string sessionId)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        try
        {
            await _sessionService.FinishSessionAsync(sessionId, userId);
            return Ok(new { message = "Assessment completed" });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpGet("validate-token")]
    [AllowAnonymous]
    public async Task<IActionResult> ValidateToken([FromQuery] string token, [FromServices] AdminDbContext db)
    {
        var invite = await db.AssessmentInvites
            .Include(i => i.Assessment)
            .FirstOrDefaultAsync(i => i.Token == token);

        if (invite == null) return NotFound(new { valid = false, message = "Token not found" });
        if (invite.IsUsed) return BadRequest(new { valid = false, message = "Token already used" });
        if (invite.ExpiresAt < DateTime.UtcNow) return BadRequest(new { valid = false, message = "Token expired" });

        return Ok(new
        {
            valid = true,
            assessmentTitle = invite.Assessment.Title,
            timeLimitMinutes = invite.Assessment.TimeLimitMinutes,
            candidateEmail = invite.CandidateEmail
        });
    }
}
