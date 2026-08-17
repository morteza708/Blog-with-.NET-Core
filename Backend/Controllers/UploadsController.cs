using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Blog.Api.DTOs;
using Blog.Api.RateLimiting;
using Blog.Api.Services;

namespace Blog.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/uploads")]
public class UploadsController : ControllerBase
{
    private readonly IImageStorageService _images;

    public UploadsController(IImageStorageService images)
    {
        _images = images;
    }

    // POST: api/uploads
    [HttpPost]
    [EnableRateLimiting(RateLimitPolicies.Upload)]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(ImageStorageService.MaxBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = ImageStorageService.MaxBytes)]
    public async Task<ActionResult<UploadResultDto>> Upload(
        [FromForm] UploadFormDto form,
        CancellationToken cancellationToken)
    {
        var file = form.File;
        if (file is null)
        {
            return BadRequest(new { message = "No file uploaded." });
        }

        await using var stream = file.OpenReadStream();
        var saved = await _images.SaveAsync(stream, file.ContentType, file.Length, cancellationToken);
        if (!saved.Success)
        {
            return BadRequest(new { message = saved.Error });
        }

        return Ok(new UploadResultDto { Url = saved.Url! });
    }
}
