using System.ComponentModel.DataAnnotations;

namespace Blog.Api.DTOs;

// Body for PUT. Id comes from the URL, not from this object.
public class UpdateBlogPostDto
{
    [Required(ErrorMessage = "Title is required.")]
    [StringLength(200, MinimumLength = 3,
        ErrorMessage = "Title must be between 3 and 200 characters.")]
    public string Title { get; set; } = string.Empty;

    [Required(ErrorMessage = "Content is required.")]
    [MinLength(10, ErrorMessage = "Content must be at least 10 characters.")]
    public string Content { get; set; } = string.Empty;

    public bool IsPublished { get; set; } = true;

    [MaxLength(500)]
    public string? CoverImageUrl { get; set; }

    public List<string> Tags { get; set; } = [];
}
