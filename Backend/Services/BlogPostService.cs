using System.Text.RegularExpressions;
using Blog.Api.Data;
using Blog.Api.DTOs;
using Blog.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Blog.Api.Services;

public class BlogPostService : IBlogPostService
{
    private readonly AppDbContext _context;

    public BlogPostService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResult<BlogPostDto>> GetPagedAsync(
        int page,
        int pageSize,
        string? search,
        bool publishedOnly = true,
        int? authorId = null,
        string? tag = null)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 50);

        // IQueryable = SQL is not sent yet. Filters stack, then one query runs.
        IQueryable<BlogPost> query = _context.BlogPosts
            .Include(p => p.Author)
            .Include(p => p.Tags);

        if (publishedOnly)
        {
            query = query.Where(p => p.IsPublished);
        }

        if (authorId is int id)
        {
            query = query.Where(p => p.AuthorId == id);
        }

        if (!string.IsNullOrWhiteSpace(tag))
        {
            var tagSlug = tag.Trim();
            query = query.Where(p => p.Tags.Any(item => item.Slug == tagSlug));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{search.Trim()}%";
            query = query.Where(p =>
                EF.Functions.ILike(p.Title, term) ||
                EF.Functions.ILike(p.Content, term) ||
                EF.Functions.ILike(p.Slug, term) ||
                p.Tags.Any(item => EF.Functions.ILike(item.Name, term)));
        }

        var totalCount = await query.CountAsync();

        var posts = await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResult<BlogPostDto>
        {
            Items = posts.Select(ToDto).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<BlogPostDto?> GetByIdAsync(int id)
    {
        var post = await _context.BlogPosts
            .Include(p => p.Author)
            .Include(p => p.Tags)
            .FirstOrDefaultAsync(p => p.Id == id);
        return post is null ? null : ToDto(post);
    }

    public async Task<BlogPostDto?> GetBySlugAsync(string slug)
    {
        var post = await _context.BlogPosts
            .Include(p => p.Author)
            .Include(p => p.Tags)
            .FirstOrDefaultAsync(p => p.Slug == slug);
        return post is null ? null : ToDto(post);
    }

    public async Task<BlogPostDto> CreateAsync(CreateBlogPostDto dto, int authorId)
    {
        var utcNow = DateTime.UtcNow;
        var post = new BlogPost
        {
            Title = dto.Title,
            Content = dto.Content,
            Slug = await EnsureUniqueSlugAsync(GenerateSlug(dto.Title)),
            CreatedAt = utcNow,
            IsPublished = dto.IsPublished,
            AuthorId = authorId,
            CoverImageUrl = dto.CoverImageUrl,
            Tags = await ResolveTagsAsync(dto.Tags)
        };

        _context.BlogPosts.Add(post);
        await _context.SaveChangesAsync();
        await _context.Entry(post).Reference(p => p.Author).LoadAsync();

        return ToDto(post);
    }

    public async Task<WriteResult> UpdateAsync(int id, UpdateBlogPostDto dto, int userId, bool isAdmin = false)
    {
        var existingPost = await _context.BlogPosts
            .Include(p => p.Tags)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (existingPost is null)
        {
            return WriteResult.NotFound;
        }

        if (!CanManage(existingPost, userId, isAdmin))
        {
            return WriteResult.Forbidden;
        }

        existingPost.Title = dto.Title;
        existingPost.Content = dto.Content;
        existingPost.Slug = await EnsureUniqueSlugAsync(GenerateSlug(dto.Title), id);
        existingPost.IsPublished = dto.IsPublished;
        existingPost.CoverImageUrl = dto.CoverImageUrl;
        existingPost.UpdatedAt = DateTime.UtcNow;
        existingPost.Tags.Clear();
        foreach (var tag in await ResolveTagsAsync(dto.Tags))
        {
            existingPost.Tags.Add(tag);
        }

        await _context.SaveChangesAsync();
        return WriteResult.Success;
    }

    public async Task<WriteResult> DeleteAsync(int id, int userId, bool isAdmin = false)
    {
        var post = await _context.BlogPosts.FindAsync(id);
        if (post is null)
        {
            return WriteResult.NotFound;
        }

        if (!CanManage(post, userId, isAdmin))
        {
            return WriteResult.Forbidden;
        }

        _context.BlogPosts.Remove(post);
        await _context.SaveChangesAsync();
        return WriteResult.Success;
    }

    private const int MaxTags = 8;

    // "My First Post!" -> "my-first-post"
    private static string GenerateSlug(string title) => TrySlug(title) ?? "post";

    private static string? TrySlug(string text)
    {
        var slug = text.Trim().ToLowerInvariant();
        slug = Regex.Replace(slug, @"\s+", "-");
        slug = Regex.Replace(slug, @"[^\p{L}\p{N}-]", "");
        slug = Regex.Replace(slug, "-{2,}", "-").Trim('-');
        return string.IsNullOrEmpty(slug) ? null : slug;
    }

    private async Task<List<Tag>> ResolveTagsAsync(IEnumerable<string>? names)
    {
        var wanted = (names ?? [])
            .Select(name => name.Trim())
            .Where(name => name.Length is >= 2 and <= 40)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(MaxTags)
            .ToList();

        var tags = new List<Tag>();
        foreach (var name in wanted)
        {
            var slug = TrySlug(name);
            if (slug is null)
            {
                continue;
            }

            var existing = await _context.Tags.FirstOrDefaultAsync(tag => tag.Slug == slug);
            if (existing is null)
            {
                existing = new Tag { Name = name, Slug = slug };
                _context.Tags.Add(existing);
            }

            tags.Add(existing);
        }

        return tags;
    }

    private static bool CanManage(BlogPost post, int userId, bool isAdmin) =>
        isAdmin || post.AuthorId == userId;

    private async Task<string> EnsureUniqueSlugAsync(string baseSlug, int? excludeId = null)
    {
        var slug = baseSlug;
        var suffix = 2;

        while (await _context.BlogPosts.AnyAsync(p =>
                   p.Slug == slug && (excludeId == null || p.Id != excludeId.Value)))
        {
            slug = $"{baseSlug}-{suffix}";
            suffix++;
        }

        return slug;
    }

    private static BlogPostDto ToDto(BlogPost post) => new()
    {
        Id = post.Id,
        Title = post.Title,
        Content = post.Content,
        Slug = post.Slug,
        CreatedAt = post.CreatedAt,
        UpdatedAt = post.UpdatedAt,
        IsPublished = post.IsPublished,
        AuthorId = post.AuthorId,
        AuthorName = post.Author?.DisplayName,
        CoverImageUrl = post.CoverImageUrl,
        Tags = post.Tags
            .OrderBy(tag => tag.Name)
            .Select(tag => new TagDto
            {
                Id = tag.Id,
                Name = tag.Name,
                Slug = tag.Slug
            })
            .ToList()
    };
}
