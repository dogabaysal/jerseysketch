# Server setup
- shared/  : Caddy (all domains) and Postgres, goes to /opt/shared
- web, api : jersey site (jerseysketch.com), goes to /opt/formaniciz

Deploy from PowerShell in this folder:

    .\deploy.ps1 -Ip 162.243.4.224

Safe to run again. Passwords are created on the server in .env files and never stored here.

## Designer and orders
- `web/design.html` + `web/js/designer.js` + `web/js/kit.js` (vector jersey drawing)
- `api/` .NET 10 minimal API; `api/schema.sql` creates and seeds the tables at startup
- Endpoints: GET /api/catalog, GET|POST /api/designs, POST /api/orders
- Prices (USD), name fee, minimum quantity, patterns and colors live in the database; seeds never overwrite your edits
- Socks are hidden until priced: `UPDATE sports SET socks_price = 4.99;`
- Orders: tables `orders` and `order_players` (no admin screen yet; use DBeaver over an SSH tunnel)
