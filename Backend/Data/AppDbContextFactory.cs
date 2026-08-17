using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Blog.Api.Data;

// Used by `dotnet ef migrations` when Program.cs cannot start (no Docker env vars).
public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql("Host=localhost;Database=MyBlogDb;Username=postgres")
            .Options;

        return new AppDbContext(options);
    }
}
