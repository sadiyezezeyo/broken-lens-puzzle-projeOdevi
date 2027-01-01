using System.Security.Claims;
using CameraPuzzle.Application.DTOs;
using CameraPuzzle.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CameraPuzzle.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProgressController : ControllerBase
{
    private readonly IProgressService _progressService;

    public ProgressController(IProgressService progressService)
    {
        _progressService = progressService;
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<List<PlayerProgressDto>>> GetMyProgress(CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        return Ok(await _progressService.GetUserProgressAsync(userId, ct));
    }

    [HttpPost("complete")]
    [Authorize]
    public async Task<ActionResult<PlayerProgressDto>> CompleteMap([FromBody] CompleteMapRequest request, CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        var result = await _progressService.CompleteMapAsync(userId, request, ct);
        return Ok(result);
    }

    [HttpPost("photo-log")]
    [Authorize]
    public async Task<IActionResult> LogPhoto([FromBody] LogPhotoRequest request, CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        await _progressService.LogPhotoAsync(userId, request, ct);
        return Ok(new { logged = true });
    }

    [HttpGet("leaderboard")]
    [AllowAnonymous]
    public async Task<ActionResult<List<LeaderboardEntryDto>>> GetLeaderboard(CancellationToken ct)
    {
        return Ok(await _progressService.GetLeaderboardAsync(ct));
    }

    [HttpPost("reset")]
    [Authorize]
    public async Task<IActionResult> ResetProgress(CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        await _progressService.ResetProgressAsync(userId, ct);
        return Ok(new { reset = true });
    }

    [HttpGet("collectibles")]
    [Authorize]
    public async Task<ActionResult<List<CollectibleItemDto>>> GetCollectibles(CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        return Ok(await _progressService.GetCollectiblesAsync(userId, ct));
    }

    [HttpPost("collectibles/{collectibleId:int}")]
    [Authorize]
    public async Task<ActionResult<CollectibleItemDto>> CollectItem(int collectibleId, CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId)) return Unauthorized();

        return Ok(await _progressService.CollectItemAsync(userId, collectibleId, ct));
    }
}
