import assert from 'node:assert/strict'
import { test } from 'node:test'

import app from '../src/worker/index.ts'

test('health endpoint reports the frontend host without claiming live data', async () => {
  const response = await app.request('https://example.test/api/health')
  assert.equal(response.status, 200)
  const body = (await response.json()) as { ok: boolean; dataSource: string }
  assert.equal(body.ok, true)
  assert.equal(body.dataSource, 'demo')
})

test('unknown API routes return JSON rather than falling through to the SPA', async () => {
  const response = await app.request('https://example.test/api/missing')
  assert.equal(response.status, 404)
  const body = (await response.json()) as { error?: string }
  assert.equal(typeof body.error, 'string')
})
