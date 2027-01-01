using CameraPuzzle.Domain.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace CameraPuzzle.Infrastructure.Persistence;

public class AppDbContext : IdentityDbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Map> Maps => Set<Map>();
    public DbSet<CameraPart> CameraParts => Set<CameraPart>();
    public DbSet<PlayerProgress> PlayerProgresses => Set<PlayerProgress>();
    public DbSet<PhotoLog> PhotoLogs => Set<PhotoLog>();
    public DbSet<CollectibleItem> CollectibleItems => Set<CollectibleItem>();
    public DbSet<UserCollectible> UserCollectibles => Set<UserCollectible>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Map>(entity =>
        {
            entity.HasKey(m => m.Id);
            entity.Property(m => m.Name).IsRequired().HasMaxLength(100);
            entity.HasMany(m => m.CameraParts)
                  .WithOne(p => p.Map)
                  .HasForeignKey(p => p.MapId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<CameraPart>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.Property(p => p.Name).IsRequired().HasMaxLength(100);
        });

        builder.Entity<PlayerProgress>(entity =>
        {
            entity.HasKey(p => p.Id);
            entity.HasIndex(p => new { p.UserId, p.MapId }).IsUnique();
        });

        builder.Entity<PhotoLog>(entity =>
        {
            entity.HasKey(p => p.Id);
        });

        builder.Entity<CollectibleItem>(entity =>
        {
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Name).IsRequired().HasMaxLength(100);
            entity.HasOne(c => c.Map)
                  .WithMany()
                  .HasForeignKey(c => c.MapId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<UserCollectible>(entity =>
        {
            entity.HasKey(uc => uc.Id);
            entity.HasIndex(uc => new { uc.UserId, uc.CollectibleItemId }).IsUnique();
            entity.HasOne(uc => uc.CollectibleItem)
                  .WithMany()
                  .HasForeignKey(uc => uc.CollectibleItemId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
