using System.Text.Json;
using Npgsql;
using NpgsqlTypes;

namespace Api;

public class Store(NpgsqlDataSource db)
{
    static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public async Task InitAsync(ILogger log)
    {
        await using var stream = typeof(Store).Assembly.GetManifestResourceStream("schema.sql")!;
        var sql = await new StreamReader(stream).ReadToEndAsync();
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                await using var cmd = db.CreateCommand(sql);
                await cmd.ExecuteNonQueryAsync();
                return;
            }
            catch (NpgsqlException ex) when (attempt < 30)   // Postgres may still be starting
            {
                log.LogWarning("Database not ready ({Attempt}): {Message}", attempt, ex.Message);
                await Task.Delay(2000);
            }
        }
    }

    async Task<List<T>> ListAsync<T>(string sql, Func<NpgsqlDataReader, T> map)
    {
        await using var cmd = db.CreateCommand(sql);
        await using var r = await cmd.ExecuteReaderAsync();
        var list = new List<T>();
        while (await r.ReadAsync()) list.Add(map(r));
        return list;
    }

    static Names ReadNames(NpgsqlDataReader r, int i) => JsonSerializer.Deserialize<Names>(r.GetString(i), Json)!;

    public async Task<Catalog> CatalogAsync() => new("USD",
        await ListAsync("SELECT code,name,jersey_price,shorts_price,socks_price,name_price,min_jerseys FROM sports WHERE active ORDER BY sort",
            r => new Sport(r.GetString(0), ReadNames(r, 1), r.GetDecimal(2), r.GetDecimal(3), r.IsDBNull(4) ? null : r.GetDecimal(4), r.GetDecimal(5), r.GetInt32(6))),
        await ListAsync("SELECT sport,part,code,name FROM patterns WHERE active ORDER BY sport,part,sort",
            r => new Option(r.GetString(0), r.GetString(1), r.GetString(2), ReadNames(r, 3))),
        await ListAsync("SELECT sport,'jersey',code,name FROM collars WHERE active ORDER BY sport,sort",
            r => new Option(r.GetString(0), r.GetString(1), r.GetString(2), ReadNames(r, 3))),
        await ListAsync("SELECT hex,name FROM colors WHERE active ORDER BY sort",
            r => new Color(r.GetString(0), r.GetString(1))));

    static void AddDesign(NpgsqlCommand cmd, Design d)
    {
        cmd.Parameters.AddWithValue(d.Sport);
        cmd.Parameters.AddWithValue(NpgsqlDbType.Jsonb, JsonSerializer.Serialize(d, Json));
    }

    const string InsertDesign = "INSERT INTO designs (sport,config) VALUES ($1,$2) RETURNING id";

    public async Task<Guid> SaveDesignAsync(Design d)
    {
        await using var cmd = db.CreateCommand(InsertDesign);
        AddDesign(cmd, d);
        return (Guid)(await cmd.ExecuteScalarAsync())!;
    }

    public async Task<Design?> GetDesignAsync(Guid id)
    {
        await using var cmd = db.CreateCommand("SELECT config FROM designs WHERE id=$1");
        cmd.Parameters.AddWithValue(id);
        return await cmd.ExecuteScalarAsync() is string json ? JsonSerializer.Deserialize<Design>(json, Json) : null;
    }

    public async Task<OrderResult> CreateOrderAsync(OrderRequest o, Catalog catalog)
    {
        // Price always comes from the database, never from the browser.
        var sport = catalog.Sports.Single(s => s.Code == o.Design.Sport);
        var unit = sport.JerseyPrice + (o.Design.Shorts.On ? sport.ShortsPrice : 0) + (o.Design.Socks.On ? sport.SocksPrice ?? 0 : 0);
        var nameFee = sport.NamePrice * o.Players.Count(p => !string.IsNullOrWhiteSpace(p.Name));
        var total = unit * o.Players.Count + nameFee;

        await using var conn = await db.OpenConnectionAsync();
        await using var tx = await conn.BeginTransactionAsync();

        await using var design = new NpgsqlCommand(InsertDesign, conn, tx);
        AddDesign(design, o.Design);
        var designId = (Guid)(await design.ExecuteScalarAsync())!;

        await using var order = new NpgsqlCommand(
            "INSERT INTO orders (design_id,customer_name,phone,email,team_name,note,unit_price,name_fee,total,currency) " +
            "VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id", conn, tx);
        foreach (var v in new object?[] { designId, o.CustomerName.Trim(), o.Phone.Trim(), o.Email, o.TeamName, o.Note, unit, nameFee, total, catalog.Currency })
            order.Parameters.Add(new NpgsqlParameter { Value = v ?? DBNull.Value });
        var id = (long)(await order.ExecuteScalarAsync())!;

        for (var i = 0; i < o.Players.Count; i++)
        {
            var p = o.Players[i];
            await using var line = new NpgsqlCommand(
                "INSERT INTO order_players (order_id,line,name,number,size) VALUES ($1,$2,$3,$4,$5)", conn, tx);
            foreach (var v in new object[] { id, i + 1, p.Name, p.Number, p.Size })
                line.Parameters.Add(new NpgsqlParameter { Value = v });
            await line.ExecuteNonQueryAsync();
        }

        await tx.CommitAsync();
        return new(id, unit, nameFee, total, catalog.Currency, designId);
    }
}
