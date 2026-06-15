using Microsoft.AspNetCore.Mvc;
using DefaultPlagiarismService.Services;

namespace PlagiarismService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlagiarismController : ControllerBase
{
    private readonly IPlagiarismService _plagiarismService;

    public PlagiarismController(IPlagiarismService plagiarismService)
    {
        _plagiarismService = plagiarismService;
    }

    [HttpGet("submission/{submissionId}")]
    public async Task<ActionResult> GetReportBySubmissionId(string submissionId)
    {
        var report = await _plagiarismService.GetReportBySubmissionIdAsync(submissionId);
        if (report == null)
        {
            return NotFound();
        }
        return Ok(report);
    }

    [HttpGet("contest/{contestId}")]
    public async Task<ActionResult<List<Models.PlagiarismReport>>> GetReportsByContest(string contestId)
    {
        var reports = await _plagiarismService.GetReportsByContestAsync(contestId);
        return Ok(reports);
    }
}
