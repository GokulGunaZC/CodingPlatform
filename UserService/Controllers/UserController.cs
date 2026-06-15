using Contracts.Dtos;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using DefaultUserService.Services;

namespace UserService.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly IValidator<UpdateUserProfileDto> _updateProfileValidator;

    public UserController(
        IUserService userService,
        IValidator<UpdateUserProfileDto> updateProfileValidator)
    {
        _userService = userService;
        _updateProfileValidator = updateProfileValidator;
    }

    [HttpGet("{userId}")]
    public async Task<ActionResult<UserDto>> GetUserProfile(string userId)
    {
        var profile = await _userService.GetUserProfileAsync(userId);
        if (profile == null)
        {
            return NotFound();
        }
        return Ok(profile);
    }

    [HttpPut("{userId}")]
    public async Task<ActionResult<UserDto>> UpdateUserProfile(string userId, [FromBody] UpdateUserProfileDto request)
    {
        var validationResult = await _updateProfileValidator.ValidateAsync(request);
        if (!validationResult.IsValid)
        {
            return BadRequest(validationResult.Errors);
        }

        try
        {
            var profile = await _userService.UpdateUserProfileAsync(userId, request);
            return Ok(profile);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(ex.Message);
        }
    }
}
