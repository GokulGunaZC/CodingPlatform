using Contracts.Dtos;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using CodeExecutionService.Services;

namespace CodeExecutionService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SubmissionController : ControllerBase
{
    private readonly ISubmissionService _submissionService;
    private readonly IValidator<CreateSubmissionDto> _createSubmissionValidator;
    private readonly IValidator<RunCodeDto> _runCodeValidator;
    private readonly ISandboxExecutor _sandboxExecutor;

    public SubmissionController(
        ISubmissionService submissionService,
        IValidator<CreateSubmissionDto> createSubmissionValidator,
        IValidator<RunCodeDto> runCodeValidator,
        ISandboxExecutor sandboxExecutor)
    {
        _submissionService = submissionService;
        _createSubmissionValidator = createSubmissionValidator;
        _runCodeValidator = runCodeValidator;
        _sandboxExecutor = sandboxExecutor;
    }

    [HttpPost]
    public async Task<ActionResult<SubmissionDto>> CreateSubmission([FromBody] CreateSubmissionDto request)
    {
        var validationResult = await _createSubmissionValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        var submission = await _submissionService.CreateSubmissionAsync(request);
        return CreatedAtAction(nameof(GetSubmissionById), new { id = submission.Id }, submission);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SubmissionDto>> GetSubmissionById(string id)
    {
        var submission = await _submissionService.GetSubmissionByIdAsync(id);
        if (submission == null)
        {
            return NotFound();
        }
        return Ok(submission);
    }

    [HttpGet("{id}/result")]
    public async Task<ActionResult<SubmissionResultDto>> GetSubmissionResult(string id)
    {
        try
        {
            var result = await _submissionService.GetSubmissionResultAsync(id);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpGet]
    public async Task<ActionResult<List<SubmissionDto>>> GetSubmissions([FromQuery] string? problemId, [FromQuery] string? userId)
    {
        if (!string.IsNullOrEmpty(userId) && string.IsNullOrEmpty(problemId))
        {
            var byUser = await _submissionService.GetSubmissionsByUserAsync(userId);
            return Ok(byUser);
        }

        if (!string.IsNullOrEmpty(problemId) && !string.IsNullOrEmpty(userId))
        {
            var byProblem = await _submissionService.GetSubmissionsByProblemAsync(problemId, userId);
            return Ok(byProblem);
        }

        return BadRequest("Provide either userId alone, or both problemId and userId.");
    }

    [HttpPost("run")]
    public async Task<ActionResult<RunCodeResultDto>> RunCode([FromBody] RunCodeDto request)
    {
        var validationResult = await _runCodeValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        try
        {
            var result = await _sandboxExecutor.ExecuteCodeAsync(
                request.Code,
                request.Language,
                request.CustomInput,
                5000, // Default time limit for custom run (5 seconds)
                256   // Default memory limit for custom run
            );

            return new RunCodeResultDto
            {
                Output = result.Output ?? string.Empty,
                Error = result.Error,
                ExecutionTime = result.ExecutionTime,
                MemoryUsed = result.MemoryUsed,
                Status = result.Status
            };
        }
        catch (Exception ex)
        {
            return StatusCode(500, new RunCodeResultDto
            {
                Output = string.Empty,
                Error = ex.Message,
                ExecutionTime = null,
                MemoryUsed = null,
                Status = Contracts.Enums.SubmissionStatus.RuntimeError
            });
        }
    }
}
