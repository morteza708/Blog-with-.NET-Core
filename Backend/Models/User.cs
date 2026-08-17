namespace Blog.Api.Models;

public class User
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    public string Role { get; set; } = Roles.Author;

    public ICollection<BlogPost> Posts { get; set; } = [];
    public ICollection<Comment> Comments { get; set; } = [];
}
