using Microsoft.EntityFrameworkCore;
using ContestService.Models;

namespace ContestService.Data;

public class ContestDbContext : DbContext
{
    public ContestDbContext(DbContextOptions<ContestDbContext> options) : base(options)
    {
    }

    public DbSet<Contest> Contests { get; set; } = null!;
    public DbSet<ContestProblem> ContestProblems { get; set; } = null!;
    public DbSet<ContestParticipant> ContestParticipants { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Contest>(entity =>
        {
            entity.HasKey(e => e.Id);
        });

        modelBuilder.Entity<ContestProblem>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.ContestId, e.ProblemId }).IsUnique();
        });

        modelBuilder.Entity<ContestParticipant>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.ContestId, e.UserId }).IsUnique();
        });
    }
}
