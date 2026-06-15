using Contracts.Dtos;
using FluentValidation;

namespace CodeExecutionService.Validators;

public class RunCodeValidator : AbstractValidator<RunCodeDto>
{
    public RunCodeValidator()
    {
        RuleFor(x => x.Code).NotEmpty().WithMessage("Code is required");
        RuleFor(x => x.Language).IsInEnum().WithMessage("Invalid programming language");
        // CustomInput is optional
    }
}
