using CameraPuzzle.API.Controllers;
using CameraPuzzle.Application.DTOs;
using CameraPuzzle.Application.Interfaces;
using CameraPuzzle.Domain.Enums;
using Microsoft.AspNetCore.Mvc;
using Moq;

namespace CameraPuzzle.Tests;

public class MapsControllerTests
{
    [Fact]
    public async Task GetAll_ShouldReturnOkWithMaps()
    {
        var mockService = new Mock<IMapService>();
        mockService.Setup(s => s.GetAllMapsAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync([
                new MapDto(1, 1, "Harita 1", "Desc", CameraAbilityType.BasicFocus, CameraAbilityType.Zoom, [])
            ]);

        var controller = new MapsController(mockService.Object);
        var result = await controller.GetAll(CancellationToken.None);

        var okResult = Assert.IsType<OkObjectResult>(result.Result);
        var maps = Assert.IsAssignableFrom<List<MapDto>>(okResult.Value);
        Assert.Single(maps);
    }

    [Fact]
    public async Task GetById_ShouldReturnNotFound_WhenMissing()
    {
        var mockService = new Mock<IMapService>();
        mockService.Setup(s => s.GetMapByIdAsync(42, It.IsAny<CancellationToken>()))
            .ReturnsAsync((MapDto?)null);

        var controller = new MapsController(mockService.Object);
        var result = await controller.GetById(42, CancellationToken.None);

        Assert.IsType<NotFoundResult>(result.Result);
    }
}
