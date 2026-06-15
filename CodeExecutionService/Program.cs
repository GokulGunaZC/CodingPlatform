using Docker.DotNet;
using FluentValidation;
using Infrastructure.DependencyInjection;
using Microsoft.EntityFrameworkCore;
using CodeExecutionService.Data;
using CodeExecutionService.Services;
using Serilog;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.IdentityModel.Tokens;
using CodeExecutionService.Validators;
using System.Text.Json.Serialization;
using System.Text.Json;
using Microsoft.Extensions.Options;
using DefaultContestService.Services;

var builder = WebApplication.CreateBuilder(args);
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .CreateLogger();

builder.Host.UseSerilog();


builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerWithJwt("Code Execution Service API");
builder.Services.AddHttpClient();


builder.Services.AddDbContext<SubmissionDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddInfrastructure(builder.Configuration);


builder.Services.Configure<SandboxOptions>(builder.Configuration.GetSection(SandboxOptions.SectionName));
builder.Services.AddSingleton<DockerClient>(sp =>
{
    var opts = sp.GetRequiredService<IOptions<SandboxOptions>>().Value;
    return new DockerClientConfiguration(new Uri(opts.DockerUri)).CreateClient();
});


//builder.Services.AddScoped<IContestService, global::DefaultContestService.Services.ContestService> ();
builder.Services.AddScoped<ISubmissionService, SubmissionService>();
builder.Services.AddScoped<ISandboxExecutor, DockerSandboxExecutor>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.CreateSubmissionDto>,CreateSubmissionValidator>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.RunCodeDto>, RunCodeValidator>();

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


using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<SubmissionDbContext>();
    db.Database.Migrate();
}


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
