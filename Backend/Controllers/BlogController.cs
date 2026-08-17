using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Blog.Api.Auth;
using Blog.Api.DTOs;
using Blog.Api.Services;

namespace Blog.Api.Controllers;

[ApiController]
[Route("api/[controller]")] // Resolves to: api/blog
public class BlogController : ControllerBase
{
    private readonly IBlogPostService _blogPostService;

    public BlogController(IBlogPostService blogPostService)
    {
        _blogPostService = blogPostService;
    }

    // GET: api/blog?page=1&pageSize=10&search=hello
    [HttpGet]
    public async Task<ActionResult<PagedResult<BlogPostDto>>> GetPosts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] string? tag = null)
    {
        var result = await _blogPostService.GetPagedAsync(page, pageSize, search, tag: tag);
        return Ok(result);
    }

    // GET: api/blog/mine
    [Authorize]
    [HttpGet("mine")]
    public async Task<ActionResult<PagedResult<BlogPostDto>>> GetMyPosts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var result = await _blogPostService.GetPagedAsync(
            page,
            pageSize,
            search: null,
            publishedOnly: false,
            authorId: User.GetUserId());
        return Ok(result);
    }

    // GET: api/blog/5
    [HttpGet("{id:int}")]
    public async Task<ActionResult<BlogPostDto>> GetPostById(int id)
    {
        var post = await _blogPostService.GetByIdAsync(id);
        if (post is null || !PostVisibility.CanView(post, User))
        {
            return NotFound();
        }

        return Ok(post);
    }

    // GET: api/blog/by-slug/hello-world
    [HttpGet("by-slug/{slug}")]
    public async Task<ActionResult<BlogPostDto>> GetPostBySlug(string slug)
    {
        var post = await _blogPostService.GetBySlugAsync(slug);
        if (post is null || !PostVisibility.CanView(post, User))
        {
            return NotFound();
        }

        return Ok(post);
    }

    // POST: api/blog
    [Authorize]
    [HttpPost]
    public async Task<ActionResult<BlogPostDto>> CreatePost(CreateBlogPostDto dto)
    {
        var created = await _blogPostService.CreateAsync(dto, User.GetUserId());
        return CreatedAtAction(nameof(GetPostBySlug), new { slug = created.Slug }, created);
    }

    // PUT: api/blog/5
    [Authorize]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdatePost(int id, UpdateBlogPostDto dto)
    {
        var result = await _blogPostService.UpdateAsync(id, dto, User.GetUserId(), User.IsAdmin());
        return result switch
        {
            WriteResult.Success => NoContent(),
            WriteResult.NotFound => NotFound(),
            WriteResult.Forbidden => Forbid(),
            _ => StatusCode(500)
        };
    }

    // DELETE: api/blog/5
    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeletePost(int id)
    {
        var result = await _blogPostService.DeleteAsync(id, User.GetUserId(), User.IsAdmin());
        return result switch
        {
            WriteResult.Success => NoContent(),
            WriteResult.NotFound => NotFound(),
            WriteResult.Forbidden => Forbid(),
            _ => StatusCode(500)
        };
    }
}
