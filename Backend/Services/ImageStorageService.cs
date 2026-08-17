using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Webp;
using SixLabors.ImageSharp.Processing;

namespace Blog.Api.Services;

public class ImageStorageService : IImageStorageService
{
    public const int MaxBytes = 2_000_000;
    public const int MaxDimension = 1600;

    private static readonly HashSet<string> AllowedTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg",
        "image/png",
        "image/webp"
    };

    private readonly string _uploadsPath;

    public ImageStorageService(IWebHostEnvironment environment)
        : this(Path.Combine(
            environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot"),
            "uploads"))
    {
    }

    public ImageStorageService(string uploadsPath)
    {
        _uploadsPath = uploadsPath;
    }

    public async Task<ImageSaveResult> SaveAsync(
        Stream content,
        string contentType,
        long length,
        CancellationToken cancellationToken = default)
    {
        if (length <= 0)
        {
            return new ImageSaveResult(false, null, "No file uploaded.");
        }

        if (length > MaxBytes)
        {
            return new ImageSaveResult(false, null, "Image must be 2 MB or smaller.");
        }

        if (!AllowedTypes.Contains(contentType))
        {
            return new ImageSaveResult(false, null, "Only jpg, png, and webp images are allowed.");
        }

        Directory.CreateDirectory(_uploadsPath);

        try
        {
            using var image = await Image.LoadAsync(content, cancellationToken);
            image.Mutate(context =>
            {
                context.AutoOrient();
                if (image.Width > MaxDimension || image.Height > MaxDimension)
                {
                    context.Resize(new ResizeOptions
                    {
                        Size = new Size(MaxDimension, MaxDimension),
                        Mode = ResizeMode.Max
                    });
                }
            });

            var fileName = $"{Guid.NewGuid():N}.webp";
            var filePath = Path.Combine(_uploadsPath, fileName);
            await image.SaveAsWebpAsync(
                filePath,
                new WebpEncoder { Quality = 80, FileFormat = WebpFileFormatType.Lossy },
                cancellationToken);

            return new ImageSaveResult(true, $"/uploads/{fileName}", null);
        }
        catch (UnknownImageFormatException)
        {
            return new ImageSaveResult(false, null, "File is not a valid image.");
        }
        catch (InvalidImageContentException)
        {
            return new ImageSaveResult(false, null, "File is not a valid image.");
        }
    }
}
