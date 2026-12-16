// Lighthouse sobre las páginas de la demo; falla si una categoría baja del mínimo.
// Uso: node tests/lighthouse.mjs [https://sitio] (CHROME_PATH apunta al Chrome).
import { execFileSync } from 'node:child_process'

const base = (process.argv[2] ?? 'http://localhost:4321').replace(/\/$/, '')
const paths = ['/', '/blog/', '/blog/hola/', '/contacto/']
const minimum = 0.95
// Mediana de varias ejecuciones: un runner cargado da picos de bloqueo que no son de la página.
const runs = 3
let failed = false

const median = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]

function measure (path) {
  const output = execFileSync('pnpm', [
    'exec', 'lighthouse', `${base}${path}`, '--quiet', '--output=json',
    '--chrome-flags=--headless=new --no-sandbox',
    '--only-categories=performance,accessibility,best-practices,seo'
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return Object.entries(JSON.parse(output).categories).map(([id, category]) => [id, category.score])
}

for (const path of paths) {
  const results = Array.from({ length: runs }, () => measure(path))
  const scores = results[0].map(([id], index) => [id, median(results.map(result => result[index][1]))])
  console.log(path.padEnd(14), scores.map(([id, score]) => `${id} ${Math.round(score * 100)}`).join(' · '))
  if (scores.some(([, score]) => score < minimum)) failed = true
}
if (failed) {
  console.error(`Alguna categoría baja de ${minimum * 100}`)
  process.exit(1)
}
