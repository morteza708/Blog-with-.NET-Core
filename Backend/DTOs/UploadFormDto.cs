using Microsoft.AspNetCore.Http;

namespace Blog.Api.DTOs;

public class UploadFormDto
{
    public IFormFile File { get; set; } = null!;
}
