using FluentValidation;
using Infrastructure.DependencyInjection;
using Microsoft.EntityFrameworkCore;
using ContestService.Data;
using DefaultContestService.Services;
using Serilog;
using ContestService.Validators;

var builder = WebApplication.CreateBuilder(args);
Log.Logger = new LoggerConfiguration()
    .ReadFrom.Configuration(builder.Configuration)
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .CreateLogger();

builder.Host.UseSerilog();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerWithJwt("Contest Service API");

builder.Services.AddDbContext<ContestDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddInfrastructure(builder.Configuration);


builder.Services.AddScoped<IContestService, global::DefaultContestService.Services.ContestService>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.CreateContestDto>,CreateContestValidator>();
builder.Services.AddScoped<IValidator<Contracts.Dtos.UpdateContestDto>,UpdateContestValidator>();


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
    var db = scope.ServiceProvider.GetRequiredService<ContestDbContext>();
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
