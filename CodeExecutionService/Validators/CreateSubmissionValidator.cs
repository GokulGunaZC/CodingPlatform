using Contracts.Dtos;
using FluentValidation;

namespace CodeExecutionService.Validators;

public class CreateSubmissionValidator : AbstractValidator<CreateSubmissionDto>
{
    public CreateSubmissionValidator()
    {
        RuleFor(x => x.UserId)
            .NotEmpty().WithMessage("User ID is required");


        RuleFor(x => x.ProblemId)
            .NotEmpty().WithMessage("Problem ID is required");

        RuleFor(x => x.Code)
            .NotEmpty().WithMessage("Code is required")
            .MaximumLength(100000).WithMessage("Code must not exceed 100000 characters");
    }
}
