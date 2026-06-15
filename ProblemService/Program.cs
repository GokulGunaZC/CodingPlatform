using FluentValidation;
using Infrastructure.DependencyInjection;
using Microsoft.EntityFrameworkCore;
using ProblemService.Data;
using DefaultProblemService.Services;
using ProblemService.Validators;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .CreateLogger();

builder.Host.UseSerilog();

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerWithJwt("Problem Service API");

// Database
builder.Services.AddDbContext<ProblemDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Infrastructure
builder.Services.AddInfrastructure(builder.Configuration);

// Application Services
builder.Services.AddScoped<IProblemService, global::DefaultProblemService.Services.ProblemService>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.CreateProblemDto>, CreateProblemValidator>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.UpdateProblemDto>, UpdateProblemValidator>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.CreateTestCaseDto>, CreateTestCaseValidator>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.CreateLanguageTemplateDto>, CreateLanguageTemplateValidator>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.UpdateLanguageTemplateDto>, UpdateLanguageTemplateValidator>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Auto-apply EF migrations on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ProblemDbContext>();
    db.Database.Migrate();
}

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowAll");

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseAuthorization();
app.MapControllers();

app.Run();
