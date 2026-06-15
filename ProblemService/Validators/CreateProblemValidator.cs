using Contracts.Dtos;
using FluentValidation;

namespace ProblemService.Validators;

public class CreateProblemValidator : AbstractValidator<CreateProblemDto>
{
    public CreateProblemValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Title is required")
            .MaximumLength(200).WithMessage("Title must not exceed 200 characters");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Description is required");

        RuleFor(x => x.TimeLimit)
            .GreaterThan(0).WithMessage("Time limit must be greater than 0");

        RuleFor(x => x.MemoryLimit)
            .GreaterThan(0).WithMessage("Memory limit must be greater than 0");

        RuleFor(x => x.Tags)
            .NotEmpty().WithMessage("At least one tag is required");
    }
}
