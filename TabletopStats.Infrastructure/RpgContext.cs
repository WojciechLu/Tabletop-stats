using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using TabletopStats.Domain.Entities;

namespace TabletopStats.Infrastructure;

public class RpgContext(DbContextOptions options) : DbContext(options)
{
    public DbSet<Person>  Persons { get; set; }
    public DbSet<SessionLog>  SessionLogs { get; set; }
    public DbSet<RpgSystem>  RpgSystems { get; set; }
    public DbSet<Adventure>  Adventures { get; set; }
    public DbSet<Campaign>  Campaigns { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var utcDateTimeConverter = new ValueConverter<DateTime, DateTime>(
            value => value.Kind == DateTimeKind.Utc
                ? value
                : value.Kind == DateTimeKind.Local
                    ? value.ToUniversalTime()
                    : DateTime.SpecifyKind(value, DateTimeKind.Utc),
            value => DateTime.SpecifyKind(value, DateTimeKind.Utc));

        modelBuilder.Entity<SessionLog>()
            .HasMany(e => e.Players)
            .WithMany(e => e.SessionPlayed)
            .UsingEntity<Dictionary<string, object>>(j => j.ToTable("PlayerSessionLog"));

        modelBuilder.Entity<SessionLog>()
            .HasOne(e => e.GameMaster)
            .WithMany(e => e.SessionRan)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<SessionLog>()
            .Property(e => e.StartTime)
            .HasConversion(utcDateTimeConverter);

        modelBuilder.Entity<SessionLog>()
            .Property(e => e.EndTime)
            .HasConversion(utcDateTimeConverter);

        modelBuilder.Entity<Campaign>()
            .HasOne(e => e.GameMaster)
            .WithMany(x => x.CampaignsRun)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<SessionLog>()
            .ToTable("SessionLogs");
    }
}
