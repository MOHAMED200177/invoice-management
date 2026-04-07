import axios, { isAxiosError } from 'axios'

const TOKEN_KEY = 'erp_token'

const baseURL =
  import.meta.env.VITE_API_URL !== undefined
    ? import.meta.env.VITE_API_URL
    : ''

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60_000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (isAxiosError(err) && err.response?.status === 401) {
      const url = err.config?.url ?? ''
      if (url.includes('/auth/login') || url.includes('/auth/register')) {
        return Promise.reject(err)
      }
      localStorage.removeItem(TOKEN_KEY)
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  },
)

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export { TOKEN_KEY }

export function getErrorMessage(err: unknown): string {
  if (isAxiosError(err)) {
    const msg = err.response?.data?.message
    if (typeof msg === 'string' && msg.trim()) return msg
    if (err.message) return err.message
    return 'Something went wrong'
  }
  if (err instanceof Error) return err.message
  return 'Something went wrong'
}

export function unwrapList<T>(data: unknown): T[] {
  if (!data || typeof data !== 'object') return []
  const d = data as Record<string, unknown>
  const nested = d.data as Record<string, unknown> | undefined
  if (nested && Array.isArray(nested.data)) return nested.data as T[]
  if (Array.isArray(d.data)) return d.data as T[]
  return []
}

export type PaginatedMeta = {
  total: number
  page: number
  limit: number
  pages: number
}

export function unwrapPaginated<T>(data: unknown): {
  items: T[]
  meta: PaginatedMeta
} {
  const items = unwrapList<T>(data)
  if (!data || typeof data !== 'object') {
    return {
      items,
      meta: { total: 0, page: 1, limit: 20, pages: 1 },
    }
  }
  const d = data as Record<string, unknown>
  return {
    items,
    meta: {
      total: Number(d.total) || items.length,
      page: Number(d.page) || 1,
      limit: Number(d.limit) || 20,
      pages: Number(d.paginate) || 1,
    },
  }
}
