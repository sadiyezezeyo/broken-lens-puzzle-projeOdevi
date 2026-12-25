using CameraPuzzle.Application.DTOs;
using CameraPuzzle.Domain.Enums;
using CameraPuzzle.Infrastructure.Persistence;
using CameraPuzzle.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;

namespace CameraPuzzle.Tests;

public class MapServiceTests
{
    private static AppDbContext CreateInMemoryContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateMapAsync_ShouldPersistMapAndCameraPart()
    {
        await using var context = CreateInMemoryContext();
        var service = new MapService(context);

        var request = new CreateMapRequest(
            1,
            "Test Harita",
            "Test Açıklama",
            CameraAbilityType.BasicFocus,
            CameraAbilityType.Zoom,
            "Test Parça",
            "Parça Açıklaması",
            1f, 2f, -3f);

        var created = await service.CreateMapAsync(request);

        Assert.Equal("Test Harita", created.Name);
        Assert.Single(created.CameraParts);
        Assert.Equal("Test Parça", created.CameraParts[0].Name);
    }

    [Fact]
    public async Task DeleteMapAsync_ShouldReturnFalse_WhenMapDoesNotExist()
    {
        await using var context = CreateInMemoryContext();
        var service = new MapService(context);

        var result = await service.DeleteMapAsync(999);

        Assert.False(result);
    }
}
