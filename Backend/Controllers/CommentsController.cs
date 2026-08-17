using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Blog.Api.Auth;
using Blog.Api.DTOs;
using Blog.Api.Services;

namespace Blog.Api.Controllers;

[ApiController]
[Route("api/blog/{postId:int}/comments")]
public class CommentsController : ControllerBase
{
    private readonly ICommentService _commentService;
    private readonly IBlogPostService _blogPostService;

    public CommentsController(ICommentService commentService, IBlogPostService blogPostService)
    {
        _commentService = commentService;
        _blogPostService = blogPostService;
    }

    // GET: api/blog/5/comments
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CommentDto>>> GetComments(int postId)
    {
        var post = await _blogPostService.GetByIdAsync(postId);
        if (post is null || !PostVisibility.CanView(post, User))
        {
            return NotFound();
        }

        var comments = await _commentService.GetByPostIdAsync(postId);
        if (comments is null)
        {
            return NotFound();
        }

        return Ok(comments);
    }

    // POST: api/blog/5/comments
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<CommentDto>> CreateComment(int postId, CreateCommentDto dto)
    {
        var created = await _commentService.CreateAsync(postId, dto, User.GetUserId());
        if (created is null)
        {
            return NotFound();
        }

        return CreatedAtAction(nameof(GetComments), new { postId }, created);
    }

    // PUT: api/blog/5/comments/3
    [Authorize]
    [HttpPut("{commentId:int}")]
    public async Task<IActionResult> UpdateComment(int postId, int commentId, CreateCommentDto dto)
    {
        var result = await _commentService.UpdateAsync(
            postId,
            commentId,
            dto,
            User.GetUserId(),
            User.IsAdmin());
        return result switch
        {
            WriteResult.Success => NoContent(),
            WriteResult.NotFound => NotFound(),
            WriteResult.Forbidden => Forbid(),
            _ => StatusCode(500)
        };
    }

    // DELETE: api/blog/5/comments/3
    [Authorize]
    [HttpDelete("{commentId:int}")]
    public async Task<IActionResult> DeleteComment(int postId, int commentId)
    {
        var result = await _commentService.DeleteAsync(postId, commentId, User.GetUserId(), User.IsAdmin());
        return result switch
        {
            WriteResult.Success => NoContent(),
            WriteResult.NotFound => NotFound(),
            WriteResult.Forbidden => Forbid(),
            _ => StatusCode(500)
        };
    }
}
