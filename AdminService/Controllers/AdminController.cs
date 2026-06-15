using AdminService.Models.DTOs;
using AdminService.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace AdminService.Controllers;

[ApiController]
[Route("api/admin/assessments")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly IAssessmentService _assessmentService;

    public AdminController(IAssessmentService assessmentService)
    {
        _assessmentService = assessmentService;
    }

    [HttpGet]
    public async Task<ActionResult<List<AssessmentSummaryDto>>> GetAll()
    {
        return Ok(await _assessmentService.GetAllAsync());
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AssessmentDetailDto>> GetById(string id)
    {
        var result = await _assessmentService.GetByIdAsync(id);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPost]
    public async Task<ActionResult<AssessmentDetailDto>> Create([FromBody] CreateAssessmentDto dto)
    {
        var adminId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? string.Empty;
        var result = await _assessmentService.CreateAsync(adminId, dto);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<AssessmentDetailDto>> Update(string id, [FromBody] UpdateAssessmentDto dto)
    {
        var result = await _assessmentService.UpdateAsync(id, dto);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPost("{id}/invite")]
    public async Task<ActionResult<InviteResponseDto>> SendInvite(string id, [FromBody] SendInviteDto dto)
    {
        try
        {
            var result = await _assessmentService.SendInviteAsync(id, dto);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpGet("{id}/results")]
    public async Task<ActionResult<List<CandidateResultDto>>> GetResults(string id)
    {
        return Ok(await _assessmentService.GetResultsAsync(id));
    }
}
