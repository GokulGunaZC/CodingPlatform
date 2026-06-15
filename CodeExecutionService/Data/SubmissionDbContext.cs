using CodeExecutionService.Models;
using Microsoft.EntityFrameworkCore;

namespace CodeExecutionService.Data;

public class SubmissionDbContext : DbContext
{
    public SubmissionDbContext(DbContextOptions<SubmissionDbContext> options) : base(options)
    {
    }

    public DbSet<Submission> Submissions { get; set; } = null!;
    public DbSet<TestCaseResult> TestCaseResults { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Submission>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Code).HasColumnType("nvarchar(max)");
        });

        modelBuilder.Entity<TestCaseResult>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.SubmissionId);
            entity.Property(e => e.Output).HasColumnType("nvarchar(max)");
            entity.Property(e => e.ExpectedOutput).HasColumnType("nvarchar(max)");
        });
    }
}
