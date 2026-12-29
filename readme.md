![workflow badge](https://github.com/lmaran/subiecte-matematica/actions/workflows/build-and-test.yml/badge.svg)

Subiecte Matematica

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
