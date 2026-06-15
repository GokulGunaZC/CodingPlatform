using Contracts.Dtos;
using FluentValidation;

namespace ProblemService.Validators;

public class CreateTestCaseValidator : AbstractValidator<CreateTestCaseDto>
{
    public CreateTestCaseValidator()
    {
        RuleFor(x => x.ProblemId)
            .NotEmpty().WithMessage("Problem ID is required");

        RuleFor(x => x.Input)
            .NotEmpty().WithMessage("Input is required");

        RuleFor(x => x.Output)
            .NotEmpty().WithMessage("Output is required");
    }
}
