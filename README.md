# Demo de Soleá

Sitio de pruebas del sistema: Astro en Cloudflare Workers con D1.

- `src/worker.ts`: entrada del Worker. `/api/*` va al servidor propio (`src/server/`); el resto, a Astro. Exporta también `scheduled` (cron).
- `cloudflare.config.ts`: Worker, bindings (D1 por ID) y cron.
- `db/migrations/`: migraciones D1 (`pnpm db:migrate`; en local, añadir `--local`).
- Node 24 lo descarga pnpm (`devEngines.runtime`).

Despliegue: `.github/workflows/deploy.yml` en cada push a `main`.
