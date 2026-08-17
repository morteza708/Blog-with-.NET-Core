using Blog.Api.DTOs;

namespace Blog.Api.Services;

public interface ICommentService
{
    Task<IReadOnlyList<CommentDto>?> GetByPostIdAsync(int postId);
    Task<CommentDto?> CreateAsync(int postId, CreateCommentDto dto, int authorId);
    Task<WriteResult> UpdateAsync(int postId, int commentId, CreateCommentDto dto, int userId, bool isAdmin = false);
    Task<WriteResult> DeleteAsync(int postId, int commentId, int userId, bool isAdmin = false);
}
