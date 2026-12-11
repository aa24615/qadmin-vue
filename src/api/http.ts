import { ApiError, type Activity, type AdminApi, type Customer, type DashboardData, type Department, type DictItem, type FileRecord, type InboxMessage, type Notice, type RecordRow, type Role, type RoleRow, type Session, type Setting, type Ticket, type User, type UserDirectory } from './types'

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
    listCustomers: (signal) => request<Customer[]>('/customers', 'GET', undefined, signal),
    saveCustomer: (body, id) => request<Customer>(id ? `/customers/${encodeURIComponent(id)}` : '/customers', id ? 'PUT' : 'POST', body),
    deleteCustomer: (id) => request<void>(`/customers/${encodeURIComponent(id)}`, 'DELETE'),
    listTickets: (signal) => request<Ticket[]>('/tickets', 'GET', undefined, signal),
    saveTicket: (body, id) => request<Ticket>(id ? `/tickets/${encodeURIComponent(id)}` : '/tickets', id ? 'PUT' : 'POST', body),
    deleteTicket: (id) => request<void>(`/tickets/${encodeURIComponent(id)}`, 'DELETE'),
    listNotices: (signal) => request<Notice[]>('/notices', 'GET', undefined, signal),
    saveNotice: (body, id) => request<Notice>(id ? `/notices/${encodeURIComponent(id)}` : '/notices', id ? 'PUT' : 'POST', body),
    deleteNotice: (id) => request<void>(`/notices/${encodeURIComponent(id)}`, 'DELETE'),
    listDepartments: (signal) => request<Department[]>('/departments', 'GET', undefined, signal),
    saveDepartment: (body, id) => request<Department>(id ? `/departments/${encodeURIComponent(id)}` : '/departments', id ? 'PUT' : 'POST', body),
    deleteDepartment: (id) => request<void>(`/departments/${encodeURIComponent(id)}`, 'DELETE'),
    listDicts: (signal) => request<DictItem[]>('/dicts', 'GET', undefined, signal),
    saveDict: (body, id) => request<DictItem>(id ? `/dicts/${encodeURIComponent(id)}` : '/dicts', id ? 'PUT' : 'POST', body),
    deleteDict: (id) => request<void>(`/dicts/${encodeURIComponent(id)}`, 'DELETE'),
    listSettings: (signal) => request<Setting[]>('/settings', 'GET', undefined, signal),
    saveSetting: (body, id) => request<Setting>(id ? `/settings/${encodeURIComponent(id)}` : '/settings', id ? 'PUT' : 'POST', body),
    deleteSetting: (id) => request<void>(`/settings/${encodeURIComponent(id)}`, 'DELETE'),
    listFiles: (signal) => request<FileRecord[]>('/files', 'GET', undefined, signal),
    saveFile: (body, id) => request<FileRecord>(id ? `/files/${encodeURIComponent(id)}` : '/files', id ? 'PUT' : 'POST', body),
    deleteFile: (id) => request<void>(`/files/${encodeURIComponent(id)}`, 'DELETE'),
    listInbox: (signal) => request<InboxMessage[]>('/inbox', 'GET', undefined, signal),
    markInbox: (id) => request<void>(`/inbox/${encodeURIComponent(id)}/read`, 'POST'),
    markAllInbox: () => request<void>('/inbox/read-all', 'POST'),
    listHiddenMenus: (signal) => request<string[]>('/menus/hidden', 'GET', undefined, signal),
    setMenuVisible: (path, visible) => request<string[]>('/menus/visible', 'PUT', { path, visible }),
    updateProfile: (body) => request<Session>('/auth/profile', 'PUT', body),
    listRecords: (resource, signal) => request<RecordRow[]>(`/records/${encodeURIComponent(resource)}`, 'GET', undefined, signal),
    saveRecord: (resource, body, id) => request<RecordRow>(id ? `/records/${encodeURIComponent(resource)}/${encodeURIComponent(id)}` : `/records/${encodeURIComponent(resource)}`, id ? 'PUT' : 'POST', body),
    deleteRecord: (resource, id) => request<void>(`/records/${encodeURIComponent(resource)}/${encodeURIComponent(id)}`, 'DELETE'),
  }
}
