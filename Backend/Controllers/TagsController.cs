using Microsoft.AspNetCore.Mvc;
using Blog.Api.DTOs;
using Blog.Api.Services;

namespace Blog.Api.Controllers;

[ApiController]
[Route("api/tags")]
public class TagsController : ControllerBase
{
    private readonly ITagService _tagService;

    public TagsController(ITagService tagService)
    {
        _tagService = tagService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<TagDto>>> GetTags()
    {
        return Ok(await _tagService.GetAllAsync());
    }
}
