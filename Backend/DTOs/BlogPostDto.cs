namespace Blog.Api.DTOs;

// Shape returned to the client. Not the database table.
public class BlogPostDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public bool IsPublished { get; set; }
    public int? AuthorId { get; set; }
    public string? AuthorName { get; set; }
    public string? CoverImageUrl { get; set; }
    public IReadOnlyList<TagDto> Tags { get; set; } = [];
}
