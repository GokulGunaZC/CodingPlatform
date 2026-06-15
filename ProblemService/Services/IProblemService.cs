using Contracts.Dtos;

namespace DefaultProblemService.Services;

public interface IProblemService
{
    Task<List<ProblemDto>> GetAllProblemsAsync();
    Task<ProblemDto?> GetProblemByIdAsync(string id);
    Task<ProblemDto> CreateProblemAsync(CreateProblemDto request);
    Task<ProblemDto> UpdateProblemAsync(string id, UpdateProblemDto request);
    Task DeleteProblemAsync(string id);
    Task<List<TestCaseDto>> GetTestCasesByProblemIdAsync(string problemId);
    Task<TestCaseDto> CreateTestCaseAsync(CreateTestCaseDto request);
    Task DeleteTestCaseAsync(string id);
    Task<List<LanguageTemplateDto>> GetLanguageTemplatesByProblemIdAsync(string problemId);
    Task<LanguageTemplateDto> CreateLanguageTemplateAsync(CreateLanguageTemplateDto request);
    Task<LanguageTemplateDto> UpdateLanguageTemplateAsync(string id, UpdateLanguageTemplateDto request);
    Task DeleteLanguageTemplateAsync(string id);
}
