using Contracts.Dtos;
using FluentValidation;

namespace ProblemService.Validators;

public class CreateLanguageTemplateValidator : AbstractValidator<CreateLanguageTemplateDto>
{
    public CreateLanguageTemplateValidator()
    {
        RuleFor(x => x.ProblemId).NotEmpty().WithMessage("Problem ID is required");
        RuleFor(x => x.Language).IsInEnum().WithMessage("Invalid programming language");
        RuleFor(x => x.TemplateCode).NotEmpty().WithMessage("Template code is required");
    }
}
