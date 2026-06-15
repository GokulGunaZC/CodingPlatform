using AdminService.Models;
using Microsoft.EntityFrameworkCore;

namespace AdminService.Data;

public class AdminDbContext : DbContext
{
    public AdminDbContext(DbContextOptions<AdminDbContext> options) : base(options) { }

    public DbSet<Assessment> Assessments { get; set; } = null!;
    public DbSet<AssessmentProblem> AssessmentProblems { get; set; } = null!;
    public DbSet<AssessmentInvite> AssessmentInvites { get; set; } = null!;
    public DbSet<CandidateSession> CandidateSessions { get; set; } = null!;
    public DbSet<AssessmentResult> AssessmentResults { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Assessment>(e =>
        {
            e.HasKey(a => a.Id);
            e.HasMany(a => a.Problems).WithOne(p => p.Assessment).HasForeignKey(p => p.AssessmentId).OnDelete(DeleteBehavior.Cascade);
            e.HasMany(a => a.Invites).WithOne(i => i.Assessment).HasForeignKey(i => i.AssessmentId).OnDelete(DeleteBehavior.Cascade);
            e.HasMany(a => a.Sessions).WithOne(s => s.Assessment).HasForeignKey(s => s.AssessmentId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AssessmentProblem>(e =>
        {
            e.HasKey(p => p.Id);
        });

        modelBuilder.Entity<AssessmentInvite>(e =>
        {
            e.HasKey(i => i.Id);
            e.HasIndex(i => i.Token).IsUnique();
        });

        modelBuilder.Entity<CandidateSession>(e =>
        {
            e.HasKey(s => s.Id);
            e.HasMany(s => s.Results).WithOne(r => r.Session).HasForeignKey(r => r.SessionId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<AssessmentResult>(e =>
        {
            e.HasKey(r => r.Id);
        });
    }
}
