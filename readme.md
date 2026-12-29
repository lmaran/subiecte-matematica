![workflow badge](https://github.com/lmaran/subiecte-matematica/actions/workflows/4-quick-deploy.yml/badge.svg)

# Subiecte Matematica

**Dev:**

The application uses PostgreSQL. Configure `POSTGRES_HOST`, `POSTGRES_PORT`,
`POSTGRES_DB_NAME`, `POSTGRES_USER`, and `POSTGRES_PASSWORD` in `.env`.

```bash
# Rulează aplicatia (tsx), fără typecheck (tsc). De typecheck se ocupă IDE-ul.
npm run dev

# Rulează aplicatia (tsx) + typecheck (tsc);
npm run dev-typecheck # cu --watch, deci cu un comportament imprevizibil pentru graceful shutdown
```

The development and type-checking watchers exclude `node_modules` and `dist`.

**Producție:**

```bash
npm run build
npm start
```

Aplicația folosește portul 1424 implicit, configurabil prin `PORT`, și expune
`GET /health` pentru verificarea serviciului.

**Quick Deploy:**

Workflow-ul `4-quick-deploy.yml` se pornește manual din GitHub Actions și
publică un release `v99.0.<numărul rulării>`, fără teste generale sau release
GitHub. Build-ul și asseturile sunt verificate înainte de deploy; dacă health
check-ul eșuează, se încearcă revenirea la release-ul anterior.

Configurează mediul GitHub `production` și secretele `DEPLOY_SSH_PRIVATE_KEY`,
`DEPLOY_SSH_KNOWN_HOSTS`, `DEPLOY_SERVER_HOST` și `DEPLOY_SERVER_USER`.
Serverul trebuie să aibă Node.js 26, `unzip`, `curl` și systemd, iar utilizatorul
SSH trebuie să poată scrie în `/opt/subiecte-matematica` și să poată rula
neinteractiv comenzile `sudo systemctl restart/status subiecte-matematica`
și `sudo journalctl -u subiecte-matematica`. Configurează DNS și un reverse
proxy HTTPS pentru `https://subiecte-matematica.ro` către portul 1424.

Înainte de primul deploy, creează `/opt/subiecte-matematica/releases` și
`/opt/subiecte-matematica/shared/logs`, precum și fișierul
`/opt/subiecte-matematica/shared/.env`, accesibil utilizatorului serviciului,
cu `PORT=1424`. Configurarea serviciului este descrisă în
[configurare-systemd.md](docs/devOps/configurare-systemd.md).

**Development:**

```bash
npm run dev # cu --watch, deci cu un comportament imprevizibil pentru graceful shutdown

# Alte variante:
node --conditions=development --import=tsx --env-file=.env src/server.ts # fără watch
```

# run tests

```bash
npm test
```

# start browser

http://localhost.ro:1424
