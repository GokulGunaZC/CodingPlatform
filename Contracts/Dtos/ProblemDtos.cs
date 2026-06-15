namespace Contracts.Dtos;

public record ProblemDto(
    string Id,
    string Title,
    string Description,
    Contracts.Enums.DifficultyLevel Difficulty,
    int TimeLimit,
    int MemoryLimit,
    List<string> Tags,
    string InputFormat,
    string OutputFormat,
    string SampleInput,
    string SampleOutput,
    string Constraints,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateProblemDto(
    string Title,
    string Description,
    Contracts.Enums.DifficultyLevel Difficulty,
    int TimeLimit,
    int MemoryLimit,
    List<string> Tags,
    string InputFormat,
    string OutputFormat,
    string SampleInput,
    string SampleOutput,
    string Constraints
);

public record UpdateProblemDto(
    string? Title,
    string? Description,
    Contracts.Enums.DifficultyLevel? Difficulty,
    int? TimeLimit,
    int? MemoryLimit,
    List<string>? Tags,
    string? InputFormat,
    string? OutputFormat,
    string? SampleInput,
    string? SampleOutput,
    string? Constraints
);

public record TestCaseDto(
    string Id,
    string ProblemId,
    string Input,
    string Output,
    bool IsHidden
);

public record CreateTestCaseDto(
    string ProblemId,
    string Input,
    string Output,
    bool IsHidden
);

public record LanguageTemplateDto(
    string Id,
    string ProblemId,
    Contracts.Enums.ProgrammingLanguage Language,
    string TemplateCode,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateLanguageTemplateDto(
    string ProblemId,
    Contracts.Enums.ProgrammingLanguage Language,
    string TemplateCode
);

public record UpdateLanguageTemplateDto(
    string? TemplateCode
);
