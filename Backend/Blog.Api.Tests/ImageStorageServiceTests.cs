using Blog.Api.Services;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;
using Xunit;

namespace Blog.Api.Tests;

public class ImageStorageServiceTests
{
    [Fact]
    public async Task SaveAsync_converts_and_resizes_to_webp()
    {
        var folder = CreateTempFolder();
        var service = new ImageStorageService(folder);

        await using var source = await CreatePngAsync(2000, 1200);
        var result = await service.SaveAsync(source, "image/png", source.Length);

        Assert.True(result.Success, result.Error);
        Assert.StartsWith("/uploads/", result.Url);
        Assert.EndsWith(".webp", result.Url);

        var savedPath = Path.Combine(folder, Path.GetFileName(result.Url!));
        Assert.True(File.Exists(savedPath));

        using var saved = await Image.LoadAsync(savedPath);
        Assert.True(saved.Width <= ImageStorageService.MaxDimension);
        Assert.True(saved.Height <= ImageStorageService.MaxDimension);
        Assert.Equal(1600, saved.Width);
        Assert.Equal(960, saved.Height);
    }

    [Fact]
    public async Task SaveAsync_rejects_non_image_bytes()
    {
        var service = new ImageStorageService(CreateTempFolder());
        await using var junk = new MemoryStream("not-an-image"u8.ToArray());

        var result = await service.SaveAsync(junk, "image/jpeg", junk.Length);

        Assert.False(result.Success);
        Assert.Equal("File is not a valid image.", result.Error);
    }

    [Fact]
    public async Task SaveAsync_rejects_disallowed_type()
    {
        var service = new ImageStorageService(CreateTempFolder());
        await using var source = await CreatePngAsync(10, 10);

        var result = await service.SaveAsync(source, "image/gif", source.Length);

        Assert.False(result.Success);
        Assert.Contains("jpg, png, and webp", result.Error);
    }

    private static string CreateTempFolder()
    {
        var path = Path.Combine(Path.GetTempPath(), "daftar-uploads", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(path);
        return path;
    }

    private static async Task<MemoryStream> CreatePngAsync(int width, int height)
    {
        using var image = new Image<Rgba32>(width, height);
        var stream = new MemoryStream();
        await image.SaveAsPngAsync(stream);
        stream.Position = 0;
        return stream;
    }
}
