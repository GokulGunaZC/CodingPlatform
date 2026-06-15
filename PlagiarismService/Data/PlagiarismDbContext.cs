using Microsoft.EntityFrameworkCore;
using PlagiarismService.Models;

namespace PlagiarismService.Data;

public class PlagiarismDbContext : DbContext
{
    public PlagiarismDbContext(DbContextOptions<PlagiarismDbContext> options) : base(options)
    {
    }

    public DbSet<PlagiarismReport> PlagiarismReports { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<PlagiarismReport>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.SubmissionId).IsUnique();
        });
    }
}
