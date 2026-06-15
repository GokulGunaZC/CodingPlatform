using Contracts.Dtos;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using DefaultProblemService.Services;

namespace ProblemService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProblemController : ControllerBase
{
    private readonly IProblemService _problemService;
    private readonly IValidator<CreateProblemDto> _createProblemValidator;
    private readonly IValidator<UpdateProblemDto> _updateProblemValidator;
    private readonly IValidator<CreateTestCaseDto> _createTestCaseValidator;
    private readonly IValidator<CreateLanguageTemplateDto> _createLanguageTemplateValidator;
    private readonly IValidator<UpdateLanguageTemplateDto> _updateLanguageTemplateValidator;

    public ProblemController(
        IProblemService problemService,
        IValidator<CreateProblemDto> createProblemValidator,
        IValidator<UpdateProblemDto> updateProblemValidator,
        IValidator<CreateTestCaseDto> createTestCaseValidator,
        IValidator<CreateLanguageTemplateDto> createLanguageTemplateValidator,
        IValidator<UpdateLanguageTemplateDto> updateLanguageTemplateValidator)
    {
        _problemService = problemService;
        _createProblemValidator = createProblemValidator;
        _updateProblemValidator = updateProblemValidator;
        _createTestCaseValidator = createTestCaseValidator;
        _createLanguageTemplateValidator = createLanguageTemplateValidator;
        _updateLanguageTemplateValidator = updateLanguageTemplateValidator;
    }

    [HttpGet]
    public async Task<ActionResult<List<ProblemDto>>> GetAllProblems()
    {
        var problems = await _problemService.GetAllProblemsAsync();
        return Ok(problems);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProblemDto>> GetProblemById(string id)
    {
        var problem = await _problemService.GetProblemByIdAsync(id);
        if (problem == null)
        {
            return NotFound();
        }
        return Ok(problem);
    }

    [HttpPost]
    public async Task<ActionResult<ProblemDto>> CreateProblem([FromBody] CreateProblemDto request)
    {
        var validationResult = await _createProblemValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        var problem = await _problemService.CreateProblemAsync(request);
        return CreatedAtAction(nameof(GetProblemById), new { id = problem.Id }, problem);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ProblemDto>> UpdateProblem(string id, [FromBody] UpdateProblemDto request)
    {
        var validationResult = await _updateProblemValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        try
        {
            var problem = await _problemService.UpdateProblemAsync(id, request);
            return Ok(problem);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteProblem(string id)
    {
        try
        {
            await _problemService.DeleteProblemAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpGet("{problemId}/testcases")]
    public async Task<ActionResult<List<TestCaseDto>>> GetTestCases(string problemId)
    {
        var testCases = await _problemService.GetTestCasesByProblemIdAsync(problemId);
        return Ok(testCases);
    }

    [HttpPost("testcases")]
    public async Task<ActionResult<TestCaseDto>> CreateTestCase([FromBody] CreateTestCaseDto request)
    {
        var validationResult = await _createTestCaseValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        var testCase = await _problemService.CreateTestCaseAsync(request);
        return Ok(testCase);
    }

    [HttpDelete("testcases/{id}")]
    public async Task<ActionResult> DeleteTestCase(string id)
    {
        try
        {
            await _problemService.DeleteTestCaseAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpGet("{problemId}/templates")]
    public async Task<ActionResult<List<LanguageTemplateDto>>> GetLanguageTemplates(string problemId)
    {
        var templates = await _problemService.GetLanguageTemplatesByProblemIdAsync(problemId);
        return Ok(templates);
    }

    [HttpPost("templates")]
    public async Task<ActionResult<LanguageTemplateDto>> CreateLanguageTemplate([FromBody] CreateLanguageTemplateDto request)
    {
        var validationResult = await _createLanguageTemplateValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        var template = await _problemService.CreateLanguageTemplateAsync(request);
        return Ok(template);
    }

    [HttpPut("templates/{id}")]
    public async Task<ActionResult<LanguageTemplateDto>> UpdateLanguageTemplate(string id, [FromBody] UpdateLanguageTemplateDto request)
    {
        var validationResult = await _updateLanguageTemplateValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        try
        {
            var template = await _problemService.UpdateLanguageTemplateAsync(id, request);
            return Ok(template);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }

    [HttpDelete("templates/{id}")]
    public async Task<ActionResult> DeleteLanguageTemplate(string id)
    {
        try
        {
            await _problemService.DeleteLanguageTemplateAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }
}
