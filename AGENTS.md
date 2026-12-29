# Demo de Soleá

Sitio de pruebas del motor: aquí llega primero cada versión nueva, antes que a las webs de clientes. Repositorio público: nada privado ni de clientes. Este archivo pertenece al proyecto.

## Abre solo la ruta de tu tarea

Ejecuta antes `pnpm install`: las guías del motor vienen en el paquete y no existen hasta entonces.

- cambiar un texto o una foto, añadir una página o un campo, publicar, «no se ha publicado» → node_modules/sansolea/docs/tareas.md
- formularios, correo, CMS, SEO, despliegue → node_modules/sansolea/docs/index.md

Las páginas viven en `src/pages/`, el blog en `src/content/blog/`, los campos y destinatarios en `src/forms.ts` y el servidor propio (`/api/ping`, cron) en `src/server/`.

## Trabajo local y publicación

Usa pnpm 12.30.1, nunca npm ni npx; pnpm descarga el Node que hace falta (≥24.11). `pnpm install`, `pnpm db:migrate:local` y `pnpm dev` (se para con `pnpm exec astro dev stop`). Antes de entregar, `pnpm check` y `pnpm build`.

Un push a `main` publica con `.github/workflows/deploy.yml` en https://sansolea-demo.seacomoseo.workers.dev. No publiques a mano con `wrangler`: el actualizador de webs necesita saber qué commit está publicado.

## Excepciones de `solea doctor`

- Dominio: es una demo, se queda en `workers.dev`.
- Copia en GitLab: la hace `.github/workflows/gitlab.yml`, propio de la demo.
