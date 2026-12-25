using CameraPuzzle.Application.DTOs;
using CameraPuzzle.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CameraPuzzle.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MapsController : ControllerBase
{
    private readonly IMapService _mapService;

    public MapsController(IMapService mapService)
    {
        _mapService = mapService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<MapDto>>> GetAll(CancellationToken ct)
    {
        return Ok(await _mapService.GetAllMapsAsync(ct));
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<MapDto>> GetById(int id, CancellationToken ct)
    {
        var map = await _mapService.GetMapByIdAsync(id, ct);
        return map is null ? NotFound() : Ok(map);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<MapDto>> Create([FromBody] CreateMapRequest request, CancellationToken ct)
    {
        var created = await _mapService.CreateMapAsync(request, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateMapRequest request, CancellationToken ct)
    {
        var updated = await _mapService.UpdateMapAsync(id, request, ct);
        return updated ? NoContent() : NotFound();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var deleted = await _mapService.DeleteMapAsync(id, ct);
        return deleted ? NoContent() : NotFound();
    }
}
