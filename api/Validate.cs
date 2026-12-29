using System.Text.RegularExpressions;

namespace Api;

public static partial class Validate
{
    static readonly HashSet<string> Sizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

    [GeneratedRegex(@"^\d{0,3}$")] private static partial Regex Number();
    [GeneratedRegex(@"^\+?[0-9 ()-]{7,20}$")] private static partial Regex Phone();

    /// <summary>Returns null when valid, otherwise a short error code.</summary>
    public static string? Design(Design? d, Catalog c)
    {
        if (d?.Jersey is null || d.Shorts is null || d.Socks is null) return "design";
        var sport = c.Sports.FirstOrDefault(s => s.Code == d.Sport);
        if (sport is null) return "sport";
        if (d.Socks.On && sport.SocksPrice is null) return "socks";

        bool Pattern(string part, string code) => c.Patterns.Any(p => p.Sport == d.Sport && p.Part == part && p.Code == code);
        bool Color(string? hex) => c.Colors.Any(x => x.Hex == hex);

        if (!Pattern("jersey", d.Jersey.Pattern) || !Pattern("shorts", d.Shorts.Pattern)) return "pattern";

        // Sports without collars (basketball) must not send one.
        var collars = c.Collars.Where(x => x.Sport == d.Sport).ToList();
        if (collars.Count == 0 ? d.Jersey.Collar is not null || d.Jersey.CollarColor is not null
                               : collars.All(x => x.Code != d.Jersey.Collar) || !Color(d.Jersey.CollarColor)) return "collar";

        if (!Color(d.Jersey.Color) || !Color(d.Jersey.PatternColor) || !Color(d.Shorts.Color) ||
            !Color(d.Shorts.PatternColor) || !Color(d.Socks.Color) || !Color(d.PrintColor)) return "color";

        if (d.FrontSponsor?.Length > 20 || d.BackSponsor?.Length > 20) return "sponsor";
        return null;
    }

    public static string? Quantity(OrderRequest o, Catalog c) =>
        o.Players.Count < c.Sports.Single(s => s.Code == o.Design.Sport).MinJerseys ? "min" : null;

    public static string? Order(OrderRequest? o)
    {
        if (o is null) return "order";
        if (string.IsNullOrWhiteSpace(o.CustomerName) || o.CustomerName.Length > 80) return "name";
        if (o.Phone is null || !Phone().IsMatch(o.Phone)) return "phone";
        if (o.Email?.Length > 120 || (!string.IsNullOrEmpty(o.Email) && !o.Email.Contains('@'))) return "email";
        if (o.TeamName?.Length > 60 || o.Note?.Length > 500) return "text";
        if (o.Players is not { Count: <= 50 }) return "players";
        if (o.Players.Any(p => p is null || p.Name is null || p.Name.Length > 16 || p.Number is null ||
                               !Number().IsMatch(p.Number) || !Sizes.Contains(p.Size ?? ""))) return "players";
        return null;
    }
}
