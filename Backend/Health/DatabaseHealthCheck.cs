using Blog.Api.Data;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Blog.Api.Health;

// Used by GET /health. Docker and later monitoring can poll this instead of hitting /api/blog.
public class DatabaseHealthCheck : IHealthCheck
{
    private readonly AppDbContext _db;

    public DatabaseHealthCheck(AppDbContext db)
    {
        _db = db;
    }

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        var canConnect = await _db.Database.CanConnectAsync(cancellationToken);
        return canConnect
            ? HealthCheckResult.Healthy("PostgreSQL is reachable.")
            : HealthCheckResult.Unhealthy("Cannot connect to PostgreSQL.");
    }
}
