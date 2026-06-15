using Contracts.Dtos;
using FluentValidation;

namespace ContestService.Validators;

public class UpdateContestValidator : AbstractValidator<UpdateContestDto>
{
    public UpdateContestValidator()
    {
        RuleFor(x => x.Title)
            .MaximumLength(200).WithMessage("Title must not exceed 200 characters")
            .When(x => x.Title != null);

        RuleFor(x => x.StartTime)
            .GreaterThan(DateTime.UtcNow).WithMessage("Start time must be in the future")
            .When(x => x.StartTime.HasValue);

        RuleFor(x => x.DurationMinutes)
            .GreaterThan(0).WithMessage("Duration must be greater than 0")
            .When(x => x.DurationMinutes.HasValue);
    }
}
