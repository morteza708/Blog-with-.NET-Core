using System.ComponentModel.DataAnnotations;

namespace Blog.Api.DTOs;

public class CreateCommentDto
{
    [Required]
    [StringLength(2000, MinimumLength = 2,
        ErrorMessage = "Comment must be between 2 and 2000 characters.")]
    public string Content { get; set; } = string.Empty;
}
