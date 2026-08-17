namespace Blog.Api.Models;

// Database entity. EF Core maps this class to the BlogPosts table.
public class BlogPost
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;

    // URL-friendly version of the title, e.g. "hello-world".
    public string Slug { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Drafts stay false until the author publishes.
    public bool IsPublished { get; set; } = true;

    public int? AuthorId { get; set; }
    public User? Author { get; set; }

    public ICollection<Comment> Comments { get; set; } = [];
    public ICollection<Tag> Tags { get; set; } = [];

    public string? CoverImageUrl { get; set; }
}
