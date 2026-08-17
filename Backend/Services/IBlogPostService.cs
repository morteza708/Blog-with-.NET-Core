using Blog.Api.DTOs;

namespace Blog.Api.Services;

// Contract for blog post operations. The controller depends on this,
// not on AppDbContext, so HTTP stays separate from data access.
public interface IBlogPostService
{
    Task<PagedResult<BlogPostDto>> GetPagedAsync(
        int page,
        int pageSize,
        string? search,
        bool publishedOnly = true,
        int? authorId = null,
        string? tag = null);
    Task<BlogPostDto?> GetByIdAsync(int id);
    Task<BlogPostDto?> GetBySlugAsync(string slug);
    Task<BlogPostDto> CreateAsync(CreateBlogPostDto dto, int authorId);
    Task<WriteResult> UpdateAsync(int id, UpdateBlogPostDto dto, int userId, bool isAdmin = false);
    Task<WriteResult> DeleteAsync(int id, int userId, bool isAdmin = false);
}
