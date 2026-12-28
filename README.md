# Server setup
- shared/  : Caddy (all domains) and Postgres, goes to /opt/shared
- web, api : jersey site (jerseysketch.com), goes to /opt/formaniciz

Deploy from PowerShell in this folder:

    .\deploy.ps1 -Ip 162.243.4.224

Safe to run again. Passwords are created on the server in .env files and never stored here.
