export async function api (request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
  const { pathname } = new URL(request.url)
  if (pathname === '/api/ping') {
    await env.DB.prepare('INSERT INTO hits (kind, at) VALUES (?, ?)').bind('ping', Date.now()).run()
    const rows = await env.DB.prepare('SELECT kind, COUNT(*) AS n, MAX(at) AS last FROM hits GROUP BY kind').all()
    return Response.json({ ok: true, hits: rows.results })
  }
  return Response.json({ error: 'not_found' }, { status: 404 })
}

export async function cron (controller: ScheduledController, env: Env): Promise<void> {
  await env.DB.prepare('INSERT INTO hits (kind, at) VALUES (?, ?)').bind(`cron:${controller.cron}`, Date.now()).run()
}
