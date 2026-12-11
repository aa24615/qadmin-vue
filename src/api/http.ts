import { ApiError, type Activity, type AdminApi, type DashboardData, type Role, type RoleRow, type Session, type User, type UserDirectory } from './types'

function fallback(status: number) {
  if (status === 401) return '登录已失效，请重新登录。'
  if (status === 403) return '当前角色没有执行此操作的权限。'
  if (status === 404) return '请求的资源不存在。'
  return `请求未完成（${status}）。`
}

export function createHttpApi(baseUrl: string, fetcher: typeof fetch = fetch): AdminApi {
  const base = baseUrl.trim().replace(/\/+$/, '')

  async function request<T>(path: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<T> {
    let response: Response
    try {
      response = await fetcher(`${base}${path}`, {
        method,
        credentials: 'include',
        headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal,
      })
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) throw error
      throw new ApiError('无法连接到服务，请检查网络后重试。', 0)
    }
    if (response.status === 204) return undefined as T
    let payload: unknown
    try {
      payload = await response.json()
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) throw error
      throw new ApiError(response.ok ? '服务返回了无法识别的响应。' : fallback(response.status), response.status)
    }
    if (!response.ok) {
      const message = (payload as { message?: unknown } | null)?.message
      throw new ApiError(typeof message === 'string' && message.trim() ? message : fallback(response.status), response.status)
    }
    return payload as T
  }

  return {
    async getSession(signal) {
      try {
        return (await request<Session | null>('/auth/session', 'GET', undefined, signal)) ?? null
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    login: (body) => request<Session>('/auth/login', 'POST', body),
    async logout() {
      try {
        await request<void>('/auth/logout', 'POST')
      } catch (error) {
        if (!(error instanceof ApiError && error.status === 401)) throw error
      }
    },
    getDashboard: (range, signal) => request<DashboardData>(`/dashboard?range=${range}`, 'GET', undefined, signal),
    listUsers: (signal) => request<UserDirectory>('/users', 'GET', undefined, signal),
    saveUser: (body, id) => request<User>(id ? `/users/${encodeURIComponent(id)}` : '/users', id ? 'PUT' : 'POST', body),
    deleteUser: (id) => request<void>(`/users/${encodeURIComponent(id)}`, 'DELETE'),
    listRoles: (signal) => request<RoleRow[]>('/roles', 'GET', undefined, signal),
    saveRole: (body, id) => request<Role>(id ? `/roles/${encodeURIComponent(id)}` : '/roles', id ? 'PUT' : 'POST', body),
    deleteRole: (id) => request<void>(`/roles/${encodeURIComponent(id)}`, 'DELETE'),
    listActivity: (signal) => request<Activity[]>('/activity', 'GET', undefined, signal),
  }
}
