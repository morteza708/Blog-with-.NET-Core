using System.Security.Claims;
using Blog.Api.Auth;
using Blog.Api.DTOs;

namespace Blog.Api.Auth;

public static class PostVisibility
{
    public static bool CanView(BlogPostDto post, ClaimsPrincipal user)
    {
        if (post.IsPublished)
        {
            return true;
        }

        if (user.Identity?.IsAuthenticated != true)
        {
            return false;
        }

        return user.IsAdmin() || post.AuthorId == user.GetUserId();
    }
}
