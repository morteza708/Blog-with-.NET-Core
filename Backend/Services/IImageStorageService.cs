namespace Blog.Api.Services;

public record ImageSaveResult(bool Success, string? Url, string? Error);

public interface IImageStorageService
{
    Task<ImageSaveResult> SaveAsync(Stream content, string contentType, long length, CancellationToken cancellationToken = default);
}
