using System.Threading.RateLimiting;
using Api;
using Microsoft.AspNetCore.HttpOverrides;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);
var connectionString = builder.Configuration.GetConnectionString("Db")
    ?? throw new InvalidOperationException("Connection string 'Db' is missing.");
builder.Services.AddSingleton(NpgsqlDataSource.Create(connectionString));
builder.Services.AddSingleton<Store>();
builder.WebHost.ConfigureKestrel(o => o.Limits.MaxRequestBodySize = 64 * 1024);

// The API is only reachable through Caddy on the docker network, so trust its X-Forwarded-For.
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor;
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
});
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("write", ctx => RateLimitPartition.GetFixedWindowLimiter(
        ctx.Connection.RemoteIpAddress?.ToString() ?? "?",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 20, Window = TimeSpan.FromMinutes(10) }));
});

var app = builder.Build();
app.UseForwardedHeaders();
app.UseRateLimiter();

await app.Services.GetRequiredService<Store>().InitAsync(app.Logger);

app.MapGet("/api/health", async (NpgsqlDataSource db) =>
{
    try
    {
        await using var cmd = db.CreateCommand("SELECT 1");
        await cmd.ExecuteScalarAsync();
        return Results.Ok(new { status = "ok", db = "ok" });
    }
    catch (NpgsqlException)
    {
        return Results.Json(new { status = "ok", db = "down" }, statusCode: 503);
    }
});

app.MapGet("/api/catalog", (Store store) => store.CatalogAsync());

app.MapGet("/api/designs/{id:guid}", async (Guid id, Store store) =>
    await store.GetDesignAsync(id) is { } d ? Results.Ok(d) : Results.NotFound());

app.MapPost("/api/designs", async (Design design, Store store) =>
{
    var error = Validate.Design(design, await store.CatalogAsync());
    if (error is not null) return Results.BadRequest(new { error });
    var id = await store.SaveDesignAsync(design);
    return Results.Created($"/api/designs/{id}", new { id });
}).RequireRateLimiting("write");

app.MapPost("/api/orders", async (OrderRequest order, Store store) =>
{
    var catalog = await store.CatalogAsync();
    var error = Validate.Order(order) ?? Validate.Design(order.Design, catalog) ?? Validate.Quantity(order, catalog);
    if (error is not null) return Results.BadRequest(new { error });
    var result = await store.CreateOrderAsync(order, catalog);
    return Results.Created((string?)null, result);
}).RequireRateLimiting("write");

app.Run();
