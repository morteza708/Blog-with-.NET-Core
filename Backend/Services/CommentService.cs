using Blog.Api.Data;
using Blog.Api.DTOs;
using Blog.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Blog.Api.Services;

public class CommentService : ICommentService
{
    private readonly AppDbContext _context;

    public CommentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<CommentDto>?> GetByPostIdAsync(int postId)
    {
        var postExists = await _context.BlogPosts.AnyAsync(p => p.Id == postId);
        if (!postExists)
        {
            return null;
        }

        var comments = await _context.Comments
            .Include(c => c.Author)
            .Where(c => c.PostId == postId)
            .OrderBy(c => c.CreatedAt)
            .ToListAsync();

        return comments.Select(ToDto).ToList();
    }

    public async Task<CommentDto?> CreateAsync(int postId, CreateCommentDto dto, int authorId)
    {
        var postExists = await _context.BlogPosts.AnyAsync(p => p.Id == postId);
        if (!postExists)
        {
            return null;
        }

        var comment = new Comment
        {
            PostId = postId,
            AuthorId = authorId,
            Content = dto.Content.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _context.Comments.Add(comment);
        await _context.SaveChangesAsync();
        await _context.Entry(comment).Reference(c => c.Author).LoadAsync();

        return ToDto(comment);
    }

    public async Task<WriteResult> UpdateAsync(
        int postId,
        int commentId,
        CreateCommentDto dto,
        int userId,
        bool isAdmin = false)
    {
        var comment = await FindCommentAsync(postId, commentId);
        if (comment is null)
        {
            return WriteResult.NotFound;
        }

        if (!CanManage(comment, userId, isAdmin))
        {
            return WriteResult.Forbidden;
        }

        comment.Content = dto.Content.Trim();
        await _context.SaveChangesAsync();
        return WriteResult.Success;
    }

    public async Task<WriteResult> DeleteAsync(int postId, int commentId, int userId, bool isAdmin = false)
    {
        var comment = await FindCommentAsync(postId, commentId);
        if (comment is null)
        {
            return WriteResult.NotFound;
        }

        if (!CanManage(comment, userId, isAdmin))
        {
            return WriteResult.Forbidden;
        }

        _context.Comments.Remove(comment);
        await _context.SaveChangesAsync();
        return WriteResult.Success;
    }

    private async Task<Comment?> FindCommentAsync(int postId, int commentId) =>
        await _context.Comments
            .Include(c => c.Post)
            .FirstOrDefaultAsync(c => c.Id == commentId && c.PostId == postId);

    private static bool CanManage(Comment comment, int userId, bool isAdmin) =>
        isAdmin || comment.AuthorId == userId || comment.Post.AuthorId == userId;

    private static CommentDto ToDto(Comment comment) => new()
    {
        Id = comment.Id,
        PostId = comment.PostId,
        Content = comment.Content,
        CreatedAt = comment.CreatedAt,
        AuthorId = comment.AuthorId,
        AuthorName = comment.Author?.DisplayName
    };
}
