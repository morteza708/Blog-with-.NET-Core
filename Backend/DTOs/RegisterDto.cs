using System.ComponentModel.DataAnnotations;

namespace Blog.Api.DTOs;

public class RegisterDto
{
    [Required]
    [EmailAddress]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(8, ErrorMessage = "Password must be at least 8 characters.")]
    public string Password { get; set; } = string.Empty;

    [Required]
    [StringLength(80, MinimumLength = 2)]
    public string DisplayName { get; set; } = string.Empty;
}
