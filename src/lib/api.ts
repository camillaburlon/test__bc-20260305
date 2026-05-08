const BASE = '/api'

let userIdProvider: () => string | null = () => null

export function setUserIdProvider(fn: () => string | null) {
  userIdProvider = fn
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')

  const userId = userIdProvider()
  if (userId) {
    headers.set('x-user-id', userId)
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  const text = await res.text()
  const data = text ? JSON.parse(text) : null

  if (!res.ok) {
    const message = (data && data.error) || `Errore ${res.status}`
    throw new Error(message)
  }

  return data as T
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
}
