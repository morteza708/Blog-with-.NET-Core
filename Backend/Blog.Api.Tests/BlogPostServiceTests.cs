using Blog.Api.Data;
using Blog.Api.DTOs;
using Blog.Api.Models;
using Blog.Api.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Blog.Api.Tests;

public class BlogPostServiceTests
{
    [Fact]
    public async Task CreateAsync_sets_author_and_slug()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);

        var post = await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Hello World",
                Content = "This is long enough to pass validation.",
                IsPublished = true
            },
            author.Id);

        Assert.Equal(author.Id, post.AuthorId);
        Assert.Equal("A", post.AuthorName);
        Assert.Equal("hello-world", post.Slug);
        Assert.True(post.IsPublished);
    }

    [Fact]
    public async Task UpdateAsync_returns_Forbidden_when_caller_is_not_author()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);
        var created = await SeedPostAsync(service, author.Id);

        var result = await service.UpdateAsync(
            created.Id,
            new UpdateBlogPostDto
            {
                Title = "Hacked title",
                Content = "Someone else tried to change this."
            },
            userId: author.Id + 1);

        Assert.Equal(WriteResult.Forbidden, result);
    }

    [Fact]
    public async Task UpdateAsync_returns_NotFound_when_post_is_missing()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);

        var result = await service.UpdateAsync(
            id: 999,
            new UpdateBlogPostDto
            {
                Title = "Missing post",
                Content = "This post does not exist."
            },
            author.Id);

        Assert.Equal(WriteResult.NotFound, result);
    }

    [Fact]
    public async Task DeleteAsync_returns_Forbidden_when_caller_is_not_author()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);
        var created = await SeedPostAsync(service, author.Id);

        var result = await service.DeleteAsync(created.Id, userId: author.Id + 1);

        Assert.Equal(WriteResult.Forbidden, result);
        Assert.NotNull(await service.GetByIdAsync(created.Id));
    }

    [Fact]
    public async Task GetBySlugAsync_returns_post()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);
        var created = await SeedPostAsync(service, author.Id);

        var found = await service.GetBySlugAsync(created.Slug);

        Assert.NotNull(found);
        Assert.Equal(created.Id, found.Id);
        Assert.Equal("original-title", found.Slug);
    }

    [Fact]
    public async Task GetBySlugAsync_returns_null_when_missing()
    {
        await using var db = CreateDatabase();
        var (service, _) = await CreateSutAsync(db);

        Assert.Null(await service.GetBySlugAsync("no-such-slug"));
    }

    [Fact]
    public async Task GetByIdAsync_returns_null_when_missing()
    {
        await using var db = CreateDatabase();
        var (service, _) = await CreateSutAsync(db);

        Assert.Null(await service.GetByIdAsync(42));
    }

    [Fact]
    public async Task DeleteAsync_allows_admin_for_another_authors_post()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);
        var created = await SeedPostAsync(service, author.Id);

        var result = await service.DeleteAsync(created.Id, userId: author.Id + 99, isAdmin: true);

        Assert.Equal(WriteResult.Success, result);
        Assert.Null(await service.GetByIdAsync(created.Id));
    }

    [Fact]
    public async Task GetPagedAsync_excludes_drafts_by_default()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);

        await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Hidden draft post",
                Content = "This draft should not appear in the public list.",
                IsPublished = false
            },
            author.Id);
        await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Visible public post",
                Content = "This published post should appear in the public list.",
                IsPublished = true
            },
            author.Id);

        var result = await service.GetPagedAsync(1, 10, null);

        Assert.Single(result.Items);
        Assert.Equal("Visible public post", result.Items[0].Title);
    }

    [Fact]
    public async Task GetPagedAsync_mine_includes_drafts_for_author()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);

        await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Hidden draft post",
                Content = "This draft should appear in my posts.",
                IsPublished = false
            },
            author.Id);

        var result = await service.GetPagedAsync(1, 10, null, publishedOnly: false, authorId: author.Id);

        Assert.Single(result.Items);
        Assert.False(result.Items[0].IsPublished);
    }

    [Fact]
    public async Task CreateAsync_attaches_tags_and_reuses_existing()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);

        var first = await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "First tagged post",
                Content = "This post has two tags attached to it.",
                IsPublished = true,
                Tags = ["Essay", "Note"]
            },
            author.Id);
        var second = await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Second tagged post",
                Content = "This post reuses the essay tag only.",
                IsPublished = true,
                Tags = ["Essay"]
            },
            author.Id);

        Assert.Equal(2, first.Tags.Count);
        Assert.Single(second.Tags);
        Assert.Equal("essay", second.Tags[0].Slug);
        Assert.Equal(2, await db.Tags.CountAsync());
    }

    [Fact]
    public async Task GetPagedAsync_filters_by_tag_slug()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);

        await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Essay post",
                Content = "This published essay should match the filter.",
                IsPublished = true,
                Tags = ["Essay"]
            },
            author.Id);
        await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Note post",
                Content = "This published note should be excluded.",
                IsPublished = true,
                Tags = ["Note"]
            },
            author.Id);

        var result = await service.GetPagedAsync(1, 10, search: null, tag: "essay");

        Assert.Single(result.Items);
        Assert.Equal("Essay post", result.Items[0].Title);
    }

    [Fact]
    public async Task UpdateAsync_replaces_tags()
    {
        await using var db = CreateDatabase();
        var (service, author) = await CreateSutAsync(db);
        var created = await service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Original title",
                Content = "Original body that is long enough.",
                IsPublished = true,
                Tags = ["Essay", "Note"]
            },
            author.Id);

        var result = await service.UpdateAsync(
            created.Id,
            new UpdateBlogPostDto
            {
                Title = created.Title,
                Content = created.Content,
                IsPublished = true,
                Tags = ["Story"]
            },
            author.Id);

        var updated = await service.GetByIdAsync(created.Id);

        Assert.Equal(WriteResult.Success, result);
        Assert.NotNull(updated);
        Assert.Single(updated.Tags);
        Assert.Equal("story", updated.Tags[0].Slug);
    }

    private static AppDbContext CreateDatabase()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static async Task<(BlogPostService Service, User Author)> CreateSutAsync(AppDbContext db)
    {
        var author = new User
        {
            Email = "author@example.com",
            DisplayName = "A",
            PasswordHash = "hash",
            CreatedAt = DateTime.UtcNow
        };
        db.Users.Add(author);
        await db.SaveChangesAsync();

        return (new BlogPostService(db), author);
    }

    private static Task<BlogPostDto> SeedPostAsync(BlogPostService service, int authorId) =>
        service.CreateAsync(
            new CreateBlogPostDto
            {
                Title = "Original title",
                Content = "Original body that is long enough.",
                IsPublished = true
            },
            authorId);
}
