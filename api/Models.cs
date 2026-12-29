namespace Api;

public record Names(string Tr, string En, string De);
public record Sport(string Code, Names Name, decimal JerseyPrice, decimal ShortsPrice, decimal? SocksPrice, decimal NamePrice, int MinJerseys);
public record Option(string Sport, string Part, string Code, Names Name);
public record Color(string Hex, string Name);
public record Catalog(string Currency, List<Sport> Sports, List<Option> Patterns, List<Option> Collars, List<Color> Colors);

public record Jersey(string Pattern, string Color, string PatternColor, string? Collar, string? CollarColor);
public record Shorts(bool On, string Pattern, string Color, string PatternColor);
public record Socks(bool On, string Color);
public record Design(string Sport, Jersey Jersey, Shorts Shorts, Socks Socks,
    string PrintColor, string? FrontSponsor, string? BackSponsor);

public record Player(string Name, string Number, string Size);
public record OrderRequest(Design Design, string CustomerName, string Phone, string? Email,
    string? TeamName, string? Note, List<Player> Players);
public record OrderResult(long OrderNo, decimal UnitPrice, decimal NameFee, decimal Total, string Currency, Guid DesignId);
