using CameraPuzzle.Domain.Entities;
using CameraPuzzle.Domain.Enums;
using CameraPuzzle.Infrastructure.Persistence;
using CameraPuzzle.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;

namespace CameraPuzzle.Tests;

public class ProgressServiceTests
{
    private static AppDbContext CreateInMemoryContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task ResetProgressAsync_ShouldClearOnlyTargetUsersProgressAndLogs()
    {
        await using var context = CreateInMemoryContext();
        context.PlayerProgresses.AddRange(
            new PlayerProgress { UserId = "user-1", MapId = 1, IsCompleted = true, Score = 900, CompletionSeconds = 10 },
            new PlayerProgress { UserId = "user-2", MapId = 1, IsCompleted = true, Score = 850, CompletionSeconds = 15 });
        context.PhotoLogs.Add(new PhotoLog
        {
            UserId = "user-1",
            MapId = 1,
            NodeName = "Başlangıç Noktası",
            ActiveAbility = CameraAbilityType.BasicFocus,
            IsPartDetected = true
        });
        await context.SaveChangesAsync();

        var service = new ProgressService(context);
        await service.ResetProgressAsync("user-1");

        Assert.Empty(context.PlayerProgresses.Where(p => p.UserId == "user-1"));
        Assert.Empty(context.PhotoLogs.Where(l => l.UserId == "user-1"));
        Assert.Single(context.PlayerProgresses.Where(p => p.UserId == "user-2"));
    }

    [Fact]
    public async Task CollectItemAsync_ShouldMarkCollectibleFoundOnce()
    {
        await using var context = CreateInMemoryContext();
        var map = new Map { Id = 1, OrderIndex = 1, Name = "1. Kristal Mağara Gölü", Description = "Test" };
        context.Maps.Add(map);
        context.CollectibleItems.Add(new CollectibleItem
        {
            Id = 10,
            MapId = 1,
            Name = "Ahşap Kedi Heykeli",
            Description = "Ağaç arkası",
            Category = "Heykel",
            IconKey = "cat"
        });
        await context.SaveChangesAsync();

        var service = new ProgressService(context);
        var first = await service.CollectItemAsync("user-1", 10);
        var second = await service.CollectItemAsync("user-1", 10);

        Assert.True(first.IsFound);
        Assert.True(second.IsFound);
        Assert.Single(context.UserCollectibles.Where(uc => uc.UserId == "user-1"));
    }
}
