using Blog.Api.DTOs;

namespace Blog.Api.Services;

public interface ITagService
{
    Task<IReadOnlyList<TagDto>> GetAllAsync();
}
