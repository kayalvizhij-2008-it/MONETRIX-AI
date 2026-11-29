import { Hono } from 'hono'

/**
 * Static host for the MONETRIX frontend.
 *
 * There is deliberately no fraud logic here: the existing FastAPI backend owns
 * detection, tracing, auth and persistence. This Worker only serves the built
 * SPA (with SPA fallback) and exposes a health endpoint used by the Settings
 * connection check.
 */
type Env = {
  ASSETS: Fetcher
}

const app = new Hono<{ Bindings: Env }>()

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    service: 'monetrix-web',
    dataSource: 'demo',
    note: 'Frontend host only. Detection services are served by the existing backend.',
  }),
)

app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
