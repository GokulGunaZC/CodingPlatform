using Contracts.Dtos;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using DefaultContestService.Services;

namespace ContestService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContestController : ControllerBase
{
    private readonly IContestService _contestService;
    private readonly IValidator<CreateContestDto> _createContestValidator;
    private readonly IValidator<UpdateContestDto> _updateContestValidator;

    public ContestController(
        IContestService contestService,
        IValidator<CreateContestDto> createContestValidator,
        IValidator<UpdateContestDto> updateContestValidator)
    {
        _contestService = contestService;
        _createContestValidator = createContestValidator;
        _updateContestValidator = updateContestValidator;
    }

    [HttpGet]
    public async Task<ActionResult<List<ContestDto>>> GetAllContests()
    {
        var contests = await _contestService.GetAllContestsAsync();
        return Ok(contests);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ContestDto>> GetContestById(string id)
    {
        var contest = await _contestService.GetContestByIdAsync(id);
        if (contest == null)
        {
            return NotFound();
        }
        return Ok(contest);
    }

    [HttpPost]
    public async Task<ActionResult<ContestDto>> CreateContest([FromBody] CreateContestDto request)
    {
        var validationResult = await _createContestValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        var contest = await _contestService.CreateContestAsync(request);
        return CreatedAtAction(nameof(GetContestById), new { id = contest.Id }, contest);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ContestDto>> UpdateContest(string id, [FromBody] UpdateContestDto request)
    {
        var validationResult = await _updateContestValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        try
        {
            var contest = await _contestService.UpdateContestAsync(id, request);
            return Ok(contest);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteContest(string id)
    {
        try
        {
            await _contestService.DeleteContestAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpPost("{contestId}/join")]
    public async Task<ActionResult> JoinContest(string contestId, [FromBody] JoinContestDto request)
    {
        await _contestService.JoinContestAsync(contestId, request.UserId, request.Username);
        return Ok();
    }

    [HttpGet("{contestId}/leaderboard")]
    public async Task<ActionResult<List<LeaderboardEntryDto>>> GetLeaderboard(string contestId)
    {
        var leaderboard = await _contestService.GetLeaderboardAsync(contestId);
        return Ok(leaderboard);
    }

    [HttpGet("global-leaderboard")]
    public async Task<ActionResult<List<LeaderboardEntryDto>>> GetGlobalLeaderboard()
    {
        // For now, return empty list - this would need to be implemented in the service
        // to aggregate data across all contests
        return Ok(new List<LeaderboardEntryDto>());
    }

    [HttpPost("{contestId}/problems")]
    public async Task<ActionResult> AddProblemToContest(string contestId, [FromBody] AddProblemDto request)
    {
        await _contestService.AddProblemToContestAsync(contestId, request.ProblemId, request.Order);
        return Ok();
    }

    [HttpDelete("{contestId}/problems/{problemId}")]
    public async Task<ActionResult> RemoveProblemFromContest(string contestId, string problemId)
    {
        await _contestService.RemoveProblemFromContestAsync(contestId, problemId);
        return Ok();
    }
}

public record JoinContestDto(string UserId, string Username);
public record AddProblemDto(string ProblemId, int Order);
