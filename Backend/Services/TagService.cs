using Blog.Api.Data;
using Blog.Api.DTOs;
using Microsoft.EntityFrameworkCore;

namespace Blog.Api.Services;

public class TagService : ITagService
{
    private readonly AppDbContext _context;

    public TagService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IReadOnlyList<TagDto>> GetAllAsync()
    {
        return await _context.Tags
            .OrderBy(tag => tag.Name)
            .Select(tag => new TagDto
            {
                Id = tag.Id,
                Name = tag.Name,
                Slug = tag.Slug,
                PostCount = tag.Posts.Count(post => post.IsPublished)
            })
            .ToListAsync();
    }
}
