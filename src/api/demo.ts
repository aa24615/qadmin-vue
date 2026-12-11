import { allPermissions, hasPermission, normalizePermissions, permissions, type Permission } from '@/core/permission'
import { protectedPaths } from '@/core/modules'
import { memoryStorage, readJson, type StoragePort } from '@/core/storage'
import { catalogApi } from './catalog'
import { recordsApi } from './records'
import { demoDataKey, demoPassword, demoSessionKey, operatorPermissions, sampleDashboard, seedDatabase, type DemoDatabase } from './demo-data'
import { ApiError, type Activity, type AdminApi, type Role, type RoleInput, type Session, type User, type UserInput } from './types'

const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

function isCore(value: unknown): value is DemoDatabase {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<DemoDatabase>
  return (data.version === 1 || data.version === 2) && Array.isArray(data.users) && Array.isArray(data.roles) && Array.isArray(data.activities)
}

function roleOption(role: Role, assignable: boolean) {
  return { id: role.id, name: role.name, assignable }
}

export function createDemoApi(storage: StoragePort = memoryStorage(), clock: () => Date = () => new Date()): AdminApi {
  const persist = (data: DemoDatabase) => storage.setItem(demoDataKey, JSON.stringify(data))

  function readDatabase() {
    const saved = readJson(storage, demoDataKey)
    const fresh = seedDatabase(clock())
    if (!isCore(saved)) {
      persist(fresh)
      return fresh
    }
    const keys = ['customers', 'tickets', 'notices', 'departments', 'dicts', 'settings', 'files', 'inbox'] as const
    let changed = saved.version !== 2 || !saved.bundles || !Array.isArray(saved.hiddenPaths)
    const data: DemoDatabase = { ...fresh, version: 2, users: saved.users, roles: saved.roles, activities: saved.activities }
    for (const key of keys) {
      const value = saved[key]
      if (Array.isArray(value)) data[key] = value as never
      else changed = true
    }
    const freshBundles = fresh.bundles
    const savedBundles = saved.bundles ?? {}
    data.hiddenPaths = Array.isArray(saved.hiddenPaths) ? saved.hiddenPaths : []
    data.bundles = { ...freshBundles }
    for (const key of Object.keys(freshBundles)) {
      if (Array.isArray(savedBundles[key])) data.bundles[key] = savedBundles[key]
      else changed = true
    }
    data.roles = data.roles.map((role) => {
      if (role.id === 'admin' && role.locked && role.permissions.join() !== allPermissions.join()) {
        changed = true
        return { ...role, permissions: [...allPermissions], description: '可以管理全部业务和系统配置。' }
      }
      const nextOperator = normalizePermissions(operatorPermissions)
      if (role.id === 'operator' && normalizePermissions(role.permissions).join() !== nextOperator.join()) {
        changed = true
        return { ...role, permissions: nextOperator, description: '可以跟进客户、处理工单，并查看产品、订单、文章、公告和文件。' }
      }
      return role
    })
    if (changed) persist(data)
    return data
  }

  function sessionFor(data: DemoDatabase, id: string | null): Session | null {
    const user = data.users.find((item) => item.id === id && item.status === 'enabled')
    const role = user ? data.roles.find((item) => item.id === user.roleId) : undefined
    if (!user || !role) return null
    return { user, role: roleOption(role, false), permissions: normalizePermissions(role.permissions) }
  }

  function currentSession(data: DemoDatabase) {
    return sessionFor(data, storage.getItem(demoSessionKey))
  }

  function authorize(data: DemoDatabase, ...required: Permission[]) {
    const session = currentSession(data)
    if (!session) throw new ApiError('登录已失效，请重新登录。', 401)
    if (required.some((code) => !hasPermission(session.permissions, code))) {
      throw new ApiError('当前角色没有执行此操作的权限。', 403)
    }
    return session
  }

  function canGrant(actor: Session, requested: readonly Permission[]) {
    return normalizePermissions(requested).every((code) => hasPermission(actor.permissions, code))
  }

  function assertGrant(actor: Session, requested: readonly Permission[]) {
    if (!canGrant(actor, requested)) throw new ApiError('不能分配超出当前账号的权限。', 403)
  }

  function commit(data: DemoDatabase, entry: Pick<Activity, 'actor' | 'area' | 'detail' | 'result'>) {
    data.activities = [{ id: newId(), at: clock().toISOString(), ...entry }, ...data.activities].slice(0, 300)
    persist(data)
  }

  function validateUser(input: UserInput): UserInput {
    const username = input.username.trim().toLowerCase()
    const name = input.name.trim()
    const email = input.email.trim()
    if (!/^[a-z0-9][a-z0-9_.-]{2,31}$/.test(username)) throw new ApiError('账号须为 3–32 位小写字母、数字或 . _ -。', 422)
    if (!name || name.length > 32) throw new ApiError('姓名须为 1–32 个字符。', 422)
    if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError('请输入有效邮箱。', 422)
    if (input.status !== 'enabled' && input.status !== 'disabled') throw new ApiError('用户状态无效。', 422)
    return { username, name, email, roleId: input.roleId, status: input.status }
  }

  function validateRole(input: RoleInput): RoleInput {
    const name = input.name.trim()
    const description = input.description.trim()
    if (!name || name.length > 24) throw new ApiError('角色名称须为 1–24 个字符。', 422)
    if (description.length > 160) throw new ApiError('角色说明不能超过 160 个字符。', 422)
    return { name, description, permissions: normalizePermissions(input.permissions) }
  }

  return {
    async getSession() {
      const session = currentSession(readDatabase())
      if (!session) storage.removeItem(demoSessionKey)
      return session
    },
    async login({ username, password }) {
      const data = readDatabase()
      const account = username.trim().toLowerCase()
      const user = data.users.find((item) => item.username === account)
      const session = user ? sessionFor(data, user.id) : null
      if (!session || password !== demoPassword) {
        commit(data, { actor: user?.username ?? '未知账号', area: 'session', detail: '登录校验未通过', result: 'failure' })
        throw new ApiError('账号或密码不正确，或该账号已停用。', 401)
      }
      storage.setItem(demoSessionKey, session.user.id)
      commit(data, { actor: session.user.username, area: 'session', detail: '登录 QAdmin', result: 'success' })
      return session
    },
    async logout() {
      const data = readDatabase()
      const session = currentSession(data)
      if (session) commit(data, { actor: session.user.username, area: 'session', detail: '退出 QAdmin', result: 'success' })
      storage.removeItem(demoSessionKey)
    },
    async getDashboard(range) {
      const data = readDatabase()
      authorize(data)
      return sampleDashboard(range, clock(), data.users)
    },
    async listUsers() {
      const data = readDatabase()
      const session = authorize(data, permissions.usersRead)
      const mayWrite = hasPermission(session.permissions, permissions.usersWrite)
      return {
        items: [...data.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        roleOptions: data.roles.map((role) => roleOption(role, mayWrite && canGrant(session, role.permissions))),
      }
    },
    async saveUser(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.usersWrite)
      const existing = id ? data.users.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该用户已不存在。', 404)
      if (existing?.locked) throw new ApiError('内置管理员不可修改。', 403)
      const previousRole = data.roles.find((role) => role.id === existing?.roleId)
      if (previousRole) assertGrant(session, previousRole.permissions)
      const values = validateUser(input)
      const target = data.roles.find((role) => role.id === values.roleId)
      if (!target) throw new ApiError('所选角色已不存在。', 422)
      assertGrant(session, target.permissions)
      if (id === session.user.id && (values.status !== 'enabled' || values.roleId !== session.user.roleId)) {
        throw new ApiError('不能停用自己或修改自己的角色。', 403)
      }
      if (data.users.some((item) => item.id !== id && item.username === values.username)) {
        throw new ApiError('该登录账号已存在。', 409)
      }
      const user: User = {
        id: existing?.id ?? newId(),
        createdAt: existing?.createdAt ?? clock().toISOString(),
        locked: existing?.locked ?? false,
        ...values,
      }
      data.users = existing ? data.users.map((item) => (item.id === id ? user : item)) : [user, ...data.users]
      commit(data, { actor: session.user.username, area: 'users', detail: `${existing ? '更新' : '新增'}了成员 ${user.name}`, result: 'success' })
      return user
    },
    async deleteUser(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.usersWrite)
      const user = data.users.find((item) => item.id === id)
      if (!user) throw new ApiError('该用户已不存在。', 404)
      if (user.locked || id === session.user.id) throw new ApiError('不能删除当前账号或内置管理员。', 403)
      const role = data.roles.find((item) => item.id === user.roleId)
      if (role) assertGrant(session, role.permissions)
      data.users = data.users.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'users', detail: `删除了成员 ${user.name}`, result: 'success' })
    },
    async listRoles() {
      const data = readDatabase()
      const session = authorize(data, permissions.rolesRead)
      const mayWrite = hasPermission(session.permissions, permissions.rolesWrite)
      return data.roles.map((role) => ({
        ...role,
        memberCount: data.users.filter((user) => user.roleId === role.id).length,
        manageable: !role.locked && mayWrite && canGrant(session, role.permissions),
      }))
    },
    async saveRole(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.rolesWrite)
      const existing = id ? data.roles.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该角色已不存在。', 404)
      if (existing?.locked) throw new ApiError('内置管理员角色不可修改。', 403)
      if (existing) assertGrant(session, existing.permissions)
      const values = validateRole(input)
      assertGrant(session, values.permissions)
      if (data.roles.some((item) => item.id !== id && item.name.toLowerCase() === values.name.toLowerCase())) {
        throw new ApiError('该角色名称已存在。', 409)
      }
      const role: Role = { id: existing?.id ?? newId(), locked: existing?.locked ?? false, ...values }
      data.roles = existing ? data.roles.map((item) => (item.id === id ? role : item)) : [...data.roles, role]
      commit(data, { actor: session.user.username, area: 'roles', detail: `${existing ? '更新' : '新增'}了角色 ${role.name}`, result: 'success' })
      return role
    },
    async deleteRole(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.rolesWrite)
      const role = data.roles.find((item) => item.id === id)
      if (!role) throw new ApiError('该角色已不存在。', 404)
      if (role.locked) throw new ApiError('内置管理员角色不可删除。', 403)
      assertGrant(session, role.permissions)
      if (data.users.some((user) => user.roleId === id)) throw new ApiError('此角色仍有成员，请先调整成员角色。', 409)
      data.roles = data.roles.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'roles', detail: `删除了角色 ${role.name}`, result: 'success' })
    },
    async listActivity() {
      const data = readDatabase()
      authorize(data, permissions.auditRead)
      return data.activities
    },
    async listHiddenMenus() {
      const data = readDatabase()
      authorize(data)
      return data.hiddenPaths
    },
    async setMenuVisible(path, visible) {
      const data = readDatabase()
      const session = authorize(data, permissions.menusRead)
      if (protectedPaths.includes(path)) throw new ApiError('这个入口需要保留。', 403)
      const next = new Set(data.hiddenPaths)
      if (visible) next.delete(path)
      else next.add(path)
      data.hiddenPaths = [...next]
      commit(data, { actor: session.user.username, area: 'settings', detail: `${visible ? '显示' : '隐藏'}了菜单 ${path}`, result: 'success' })
      return data.hiddenPaths
    },
    async updateProfile(input) {
      const data = readDatabase()
      const session = authorize(data)
      const user = data.users.find((item) => item.id === session.user.id)
      if (!user) throw new ApiError('当前账号已不存在。', 404)
      const name = input.name.trim()
      const email = input.email.trim()
      if (!name || name.length > 32) throw new ApiError('姓名须为 1–32 个字符。', 422)
      if (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError('请输入有效邮箱。', 422)
      user.name = name
      user.email = email
      commit(data, { actor: user.username, area: 'users', detail: `更新了自己的资料 ${name}`, result: 'success' })
      const next = sessionFor(data, user.id)
      if (!next) throw new ApiError('登录已失效，请重新登录。', 401)
      return next
    },
    ...catalogApi({ readDatabase, authorize, commit, touch: persist, newId, clock }),
    ...recordsApi({ readDatabase, authorize, commit, newId }),
  }
}

export function clearDemoDatabase(storage: StoragePort) {
  storage.removeItem(demoDataKey)
}
