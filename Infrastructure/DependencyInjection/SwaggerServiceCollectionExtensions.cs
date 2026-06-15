using Microsoft.Extensions.DependencyInjection;
using Microsoft.OpenApi.Models;

namespace Infrastructure.DependencyInjection;

public static class SwaggerServiceCollectionExtensions
{
    /// <summary>
    /// Registers SwaggerGen with a JWT Bearer security definition so the Swagger UI
    /// shows an "Authorize" button. Paste the raw JWT (no "Bearer " prefix required).
    /// </summary>
    public static IServiceCollection AddSwaggerWithJwt(this IServiceCollection services, string title = "API")
    {
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo { Title = title, Version = "v1" });

            var securityScheme = new OpenApiSecurityScheme
            {
                Name = "Authorization",
                Description = "Enter your JWT access token below.",
                In = ParameterLocation.Header,
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT",
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            };

            options.AddSecurityDefinition("Bearer", securityScheme);
            options.AddSecurityRequirement(new OpenApiSecurityRequirement
            {
                { securityScheme, Array.Empty<string>() }
            });
        });

        return services;
    }
}
