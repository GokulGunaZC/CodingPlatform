using Contracts.Dtos;
using FluentValidation;

namespace ProblemService.Validators;

public class UpdateProblemValidator : AbstractValidator<UpdateProblemDto>
{
    public UpdateProblemValidator()
    {
        RuleFor(x => x.Title)
            .MaximumLength(200).WithMessage("Title must not exceed 200 characters")
            .When(x => x.Title != null);

        RuleFor(x => x.TimeLimit)
            .GreaterThan(0).WithMessage("Time limit must be greater than 0")
            .When(x => x.TimeLimit.HasValue);

        RuleFor(x => x.MemoryLimit)
            .GreaterThan(0).WithMessage("Memory limit must be greater than 0")
            .When(x => x.MemoryLimit.HasValue);
    }
}
