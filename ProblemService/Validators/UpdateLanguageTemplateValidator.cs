using Contracts.Dtos;
using FluentValidation;

namespace ProblemService.Validators;

public class UpdateLanguageTemplateValidator : AbstractValidator<UpdateLanguageTemplateDto>
{
    public UpdateLanguageTemplateValidator()
    {
        RuleFor(x => x.TemplateCode).NotEmpty().WithMessage("Template code is required");
    }
}
