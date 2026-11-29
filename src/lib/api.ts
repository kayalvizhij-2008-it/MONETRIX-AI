/**
 * API service layer — connection scaffold for the existing MONETRIX backend.
 *
 * The authorised FastAPI fraud-detection backend (detection models, tracing
 * engine, orchestrator, auth, database schema) remains the system of record and
 * is *not* rebuilt here. This module only defines how the frontend will talk to
 * it once it is wired up.
 *
 * - The base URL is configurable through `VITE_API_BASE_URL`.
 * - Nothing is fetched unless a base URL is configured. Until then the UI runs
 *   on the explicit demonstration dataset in `src/data/demo.ts` and labels it.
 * - The paths in `endpoints` are a provisional mapping only. They must be
 *   reconciled with the existing backend's OpenAPI schema before integration;
 *   they are not a specification of new backend behaviour.
 */

export type DataSource = 'demo' | 'live'

const configuredBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? ''

/** Base URL for the existing backend, without a trailing slash. Empty in demo mode. */
export const API_BASE_URL = configuredBase.replace(/\/+$/, '')

/** 'live' once a backend base URL is provided at build time. */
export const DATA_SOURCE: DataSource = API_BASE_URL ? 'live' : 'demo'

export const isDemo = DATA_SOURCE === 'demo'

/** Provisional path map. Reconcile with the backend's published schema. */
export const endpoints = {
  health: '/api/health',
  dashboard: '/api/dashboard/summary',
  complaints: '/api/complaints',
  complaint: (id: string) => `/api/complaints/${id}`,
  transactions: '/api/transactions',
  transaction: (id: string) => `/api/transactions/${id}`,
  transactionTrace: (id: string) => `/api/transactions/${id}/trace`,
  muleAccounts: '/api/accounts/mule-radar',
  investigations: '/api/investigations',
  investigation: (id: string) => `/api/investigations/${id}`,
  actions: '/api/actions',
  audit: '/api/audit',
  analytics: '/api/analytics',
} as const

export class ApiError extends Error {
  readonly status: number
  readonly detail: unknown
  readonly requestId?: string

  constructor(message: string, status: number, detail?: unknown, requestId?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
    this.requestId = requestId
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown; timeoutMs?: number }

/**
 * JSON request helper with abort support and consistent error mapping.
 * Throws `ApiError` for HTTP and transport failures so screens can render a
 * single error state.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_BASE_URL) {
    throw new ApiError(
      'No backend is connected. MONETRIX is running on its demonstration dataset.',
      503,
      { code: 'demo_mode' },
    )
  }

  const { body, timeoutMs = 15_000, headers, signal, ...rest } = options
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  signal?.addEventListener('abort', () => controller.abort(), { once: true })

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'include',
      signal: controller.signal,
    })

    const requestId = response.headers.get('x-request-id') ?? undefined
    const payload = await response.json().catch(() => null)

    if (!response.ok) {
      const body = payload as { error?: unknown; detail?: unknown } | null
      const detail =
        typeof body?.error === 'string' ? body.error : typeof body?.detail === 'string' ? body.detail : ''
      throw new ApiError(detail || `Request failed with status ${response.status}`, response.status, payload, requestId)
    }
    return payload as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The request timed out before the backend responded.', 408)
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network request failed.',
      0,
    )
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The typed surface each screen will consume once the backend is connected.
 * Signatures are intentionally generic until the backend fields are mapped.
 */
export const api = {
  health: () => request<{ ok: boolean; version?: string }>(endpoints.health),
  dashboard: () => request<unknown>(endpoints.dashboard),
  complaints: {
    list: () => request<unknown>(endpoints.complaints),
    create: (payload: unknown) => request<unknown>(endpoints.complaints, { method: 'POST', body: payload }),
    get: (id: string) => request<unknown>(endpoints.complaint(id)),
  },
  transactions: {
    list: () => request<unknown>(endpoints.transactions),
    get: (id: string) => request<unknown>(endpoints.transaction(id)),
    trace: (id: string) => request<unknown>(endpoints.transactionTrace(id)),
  },
  muleAccounts: () => request<unknown>(endpoints.muleAccounts),
  investigations: {
    list: () => request<unknown>(endpoints.investigations),
    get: (id: string) => request<unknown>(endpoints.investigation(id)),
  },
  actions: () => request<unknown>(endpoints.actions),
  audit: () => request<unknown>(endpoints.audit),
  analytics: () => request<unknown>(endpoints.analytics),
}
