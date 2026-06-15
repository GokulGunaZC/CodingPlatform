using Contracts.Constants;
using Contracts.Dtos;
using Contracts.Messaging;
using Microsoft.EntityFrameworkCore;
using ProblemService.Data;
using ProblemService.Models;

namespace DefaultProblemService.Services;

public class ProblemService : IProblemService
{
    private readonly ProblemDbContext _context;
    private readonly ICacheService _cacheService;

    public ProblemService(
        ProblemDbContext context,
        ICacheService cacheService)
    {
        _context = context;
        _cacheService = cacheService;
    }

    public async Task<List<ProblemDto>> GetAllProblemsAsync()
    {
        var problems = await _context.Problems.ToListAsync();
        return problems.Select(MapToDto).ToList();
    }

    public async Task<ProblemDto?> GetProblemByIdAsync(string id)
    {
        var cacheKey = CacheKeys.ProblemDetails(id);
        var cached = await _cacheService.GetAsync<ProblemDto>(cacheKey);
        if (cached != null)
        {
            return cached;
        }

        var problem = await _context.Problems.FirstOrDefaultAsync(p => p.Id == id);
        if (problem == null)
        {
            return null;
        }

        var problemDto = MapToDto(problem);
        await _cacheService.SetAsync(cacheKey, problemDto, TimeSpan.FromMinutes(30));
        return problemDto;
    }

    public async Task<ProblemDto> CreateProblemAsync(CreateProblemDto request)
    {
        var problem = new Problem
        {
            Title = request.Title,
            Description = request.Description,
            Difficulty = request.Difficulty,
            TimeLimit = request.TimeLimit,
            MemoryLimit = request.MemoryLimit,
            Tags = request.Tags?.Select(t => t.Trim().ToLowerInvariant()).Distinct().ToList() ?? new List<string>(),
            InputFormat = request.InputFormat ?? string.Empty,
            OutputFormat = request.OutputFormat ?? string.Empty,
            SampleInput = request.SampleInput ?? string.Empty,
            SampleOutput = request.SampleOutput ?? string.Empty,
            Constraints = request.Constraints ?? string.Empty,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Problems.Add(problem);
        await _context.SaveChangesAsync();

        return MapToDto(problem);
    }

    public async Task<ProblemDto> UpdateProblemAsync(string id, UpdateProblemDto request)
    {
        var problem = await _context.Problems.FirstOrDefaultAsync(p => p.Id == id);
        if (problem == null)
        {
            throw new KeyNotFoundException("Problem not found");
        }

        if (request.Title != null)
            problem.Title = request.Title;
        if (request.Description != null)
            problem.Description = request.Description;
        if (request.Difficulty.HasValue)
            problem.Difficulty = request.Difficulty.Value;
        if (request.TimeLimit.HasValue)
            problem.TimeLimit = request.TimeLimit.Value;
        if (request.MemoryLimit.HasValue)
            problem.MemoryLimit = request.MemoryLimit.Value;
        if (request.Tags != null)
            problem.Tags = request.Tags.Select(t => t.Trim().ToLowerInvariant()).Distinct().ToList();
        
        if (request.InputFormat != null)
            problem.InputFormat = request.InputFormat;
        if (request.OutputFormat != null)
            problem.OutputFormat = request.OutputFormat;
        if (request.SampleInput != null)
            problem.SampleInput = request.SampleInput;
        if (request.SampleOutput != null)
            problem.SampleOutput = request.SampleOutput;
        if (request.Constraints != null)
            problem.Constraints = request.Constraints;

        problem.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        // Invalidate cache
        await _cacheService.RemoveAsync(CacheKeys.ProblemDetails(id));

        return MapToDto(problem);
    }

    public async Task DeleteProblemAsync(string id)
    {
        var problem = await _context.Problems.FirstOrDefaultAsync(p => p.Id == id);
        if (problem == null)
        {
            throw new KeyNotFoundException("Problem not found");
        }

        _context.Problems.Remove(problem);
        await _context.SaveChangesAsync();

        // Invalidate cache
        await _cacheService.RemoveAsync(CacheKeys.ProblemDetails(id));
    }

    public async Task<List<TestCaseDto>> GetTestCasesByProblemIdAsync(string problemId)
    {
        var testCases = await _context.TestCases
            .Where(tc => tc.ProblemId == problemId)
            .ToListAsync();

        return testCases.Select(MapToDto).ToList();
    }

    public async Task<TestCaseDto> CreateTestCaseAsync(CreateTestCaseDto request)
    {
        var testCase = new TestCase
        {
            ProblemId = request.ProblemId,
            Input = request.Input,
            Output = request.Output,
            IsHidden = request.IsHidden
        };

        _context.TestCases.Add(testCase);
        await _context.SaveChangesAsync();

        return MapToDto(testCase);
    }

    public async Task DeleteTestCaseAsync(string id)
    {
        var testCase = await _context.TestCases.FirstOrDefaultAsync(tc => tc.Id == id);
        if (testCase == null)
        {
            throw new KeyNotFoundException("Test case not found");
        }

        _context.TestCases.Remove(testCase);
        await _context.SaveChangesAsync();
    }

    private static ProblemDto MapToDto(Problem problem)
    {
        return new ProblemDto(
            problem.Id,
            problem.Title,
            problem.Description,
            problem.Difficulty,
            problem.TimeLimit,
            problem.MemoryLimit,
            problem.Tags,
            problem.InputFormat,
            problem.OutputFormat,
            problem.SampleInput,
            problem.SampleOutput,
            problem.Constraints,
            problem.CreatedAt,
            problem.UpdatedAt
        );
    }

    private static TestCaseDto MapToDto(TestCase testCase)
    {
        return new TestCaseDto(
            testCase.Id,
            testCase.ProblemId,
            testCase.Input,
            testCase.Output,
            testCase.IsHidden
        );
    }

    public async Task<List<LanguageTemplateDto>> GetLanguageTemplatesByProblemIdAsync(string problemId)
    {
        var templates = await _context.LanguageTemplates
            .Where(lt => lt.ProblemId == problemId)
            .ToListAsync();

        return templates.Select(MapToDto).ToList();
    }

    public async Task<LanguageTemplateDto> CreateLanguageTemplateAsync(CreateLanguageTemplateDto request)
    {
        var template = new LanguageTemplate
        {
            ProblemId = request.ProblemId,
            Language = request.Language,
            TemplateCode = request.TemplateCode,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.LanguageTemplates.Add(template);
        await _context.SaveChangesAsync();

        return MapToDto(template);
    }

    public async Task<LanguageTemplateDto> UpdateLanguageTemplateAsync(string id, UpdateLanguageTemplateDto request)
    {
        var template = await _context.LanguageTemplates.FirstOrDefaultAsync(lt => lt.Id == id);
        if (template == null)
        {
            throw new KeyNotFoundException("Language template not found");
        }

        if (request.TemplateCode != null)
            template.TemplateCode = request.TemplateCode;

        template.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return MapToDto(template);
    }

    public async Task DeleteLanguageTemplateAsync(string id)
    {
        var template = await _context.LanguageTemplates.FirstOrDefaultAsync(lt => lt.Id == id);
        if (template == null)
        {
            throw new KeyNotFoundException("Language template not found");
        }

        _context.LanguageTemplates.Remove(template);
        await _context.SaveChangesAsync();
    }

    private static LanguageTemplateDto MapToDto(LanguageTemplate template)
    {
        return new LanguageTemplateDto(
            template.Id,
            template.ProblemId,
            template.Language,
            template.TemplateCode,
            template.CreatedAt,
            template.UpdatedAt
        );
    }
}
