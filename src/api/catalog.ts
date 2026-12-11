import { permissions, type Permission } from '@/core/permission'
import type { DemoDatabase } from './demo-data'
import {
  ApiError,
  type Activity,
  type AdminApi,
  type CustomerInput,
  type CustomerLevel,
  type CustomerStatus,
  type FileKind,
  type NoticeCategory,
  type NoticeInput,
  type NoticeStatus,
  type Session,
  type TicketInput,
  type TicketPriority,
  type TicketStatus,
} from './types'

export interface CatalogContext {
  readDatabase: () => DemoDatabase
  authorize: (data: DemoDatabase, ...required: Permission[]) => Session
  commit: (data: DemoDatabase, entry: Pick<Activity, 'actor' | 'area' | 'detail' | 'result'>) => void
  touch: (data: DemoDatabase) => void
  newId: () => string
  clock: () => Date
}

function text(value: string, label: string, max: number) {
  const next = value.trim()
  if (!next || next.length > max) throw new ApiError(`${label}须为 1–${max} 个字符。`, 422)
  return next
}

function oneOf<T extends string>(value: string, allowed: readonly T[], label: string): T {
  if ((allowed as readonly string[]).includes(value)) return value as T
  throw new ApiError(`${label}无效。`, 422)
}

function integer(value: number, label: string, min: number, max: number) {
  if (!Number.isInteger(value) || value < min || value > max) throw new ApiError(`${label}须为 ${min}–${max} 的整数。`, 422)
  return value
}

export function catalogApi(ctx: CatalogContext): Pick<AdminApi, 'listCustomers' | 'saveCustomer' | 'deleteCustomer' | 'listTickets' | 'saveTicket' | 'deleteTicket' | 'listNotices' | 'saveNotice' | 'deleteNotice' | 'listDepartments' | 'saveDepartment' | 'deleteDepartment' | 'listDicts' | 'saveDict' | 'deleteDict' | 'listSettings' | 'saveSetting' | 'deleteSetting' | 'listFiles' | 'saveFile' | 'deleteFile' | 'listInbox' | 'markInbox' | 'markAllInbox'> {
  const { readDatabase, authorize, commit, touch, newId, clock } = ctx

  function validateCustomer(input: CustomerInput): CustomerInput {
    const phone = input.phone.trim()
    if (!/^[\d+\-()\s]{5,20}$/.test(phone)) throw new ApiError('请输入 5–20 位电话。', 422)
    return {
      name: text(input.name, '姓名', 32),
      company: text(input.company, '公司', 40),
      phone,
      level: oneOf<CustomerLevel>(input.level, ['normal', 'important', 'strategic'], '客户级别'),
      owner: text(input.owner, '负责人', 32),
      status: oneOf<CustomerStatus>(input.status, ['active', 'paused'], '客户状态'),
    }
  }

  function validateTicket(input: TicketInput): TicketInput {
    return {
      title: text(input.title, '标题', 40),
      customer: text(input.customer, '客户', 40),
      priority: oneOf<TicketPriority>(input.priority, ['low', 'normal', 'high', 'urgent'], '优先级'),
      status: oneOf<TicketStatus>(input.status, ['open', 'processing', 'done'], '工单状态'),
      assignee: text(input.assignee, '处理人', 32),
      summary: text(input.summary, '说明', 200),
    }
  }

  function validateNotice(input: NoticeInput): NoticeInput {
    return {
      title: text(input.title, '标题', 40),
      category: oneOf<NoticeCategory>(input.category, ['product', 'ops', 'hr'], '栏目'),
      status: oneOf<NoticeStatus>(input.status, ['draft', 'published'], '公告状态'),
      body: text(input.body, '正文', 500),
    }
  }

  return {
    async listCustomers() {
      const data = readDatabase()
      authorize(data, permissions.customersRead)
      return [...data.customers].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async saveCustomer(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.customersWrite)
      const existing = id ? data.customers.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该客户已不存在。', 404)
      const values = validateCustomer(input)
      const row = { id: existing?.id ?? newId(), createdAt: existing?.createdAt ?? clock().toISOString(), ...values }
      data.customers = existing ? data.customers.map((item) => (item.id === id ? row : item)) : [row, ...data.customers]
      commit(data, { actor: session.user.username, area: 'customers', detail: `${existing ? '更新' : '新增'}了客户 ${row.name}`, result: 'success' })
      return row
    },
    async deleteCustomer(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.customersWrite)
      const row = data.customers.find((item) => item.id === id)
      if (!row) throw new ApiError('该客户已不存在。', 404)
      data.customers = data.customers.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'customers', detail: `删除了客户 ${row.name}`, result: 'success' })
    },
    async listTickets() {
      const data = readDatabase()
      authorize(data, permissions.ticketsRead)
      return [...data.tickets].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    },
    async saveTicket(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.ticketsWrite)
      const existing = id ? data.tickets.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该工单已不存在。', 404)
      const values = validateTicket(input)
      const row = { id: existing?.id ?? newId(), updatedAt: clock().toISOString(), ...values }
      data.tickets = existing ? data.tickets.map((item) => (item.id === id ? row : item)) : [row, ...data.tickets]
      commit(data, { actor: session.user.username, area: 'tickets', detail: `${existing ? '更新' : '新增'}了工单 ${row.title}`, result: 'success' })
      return row
    },
    async deleteTicket(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.ticketsWrite)
      const row = data.tickets.find((item) => item.id === id)
      if (!row) throw new ApiError('该工单已不存在。', 404)
      data.tickets = data.tickets.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'tickets', detail: `删除了工单 ${row.title}`, result: 'success' })
    },
    async listNotices() {
      const data = readDatabase()
      authorize(data, permissions.noticesRead)
      return [...data.notices].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    },
    async saveNotice(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.noticesWrite)
      const existing = id ? data.notices.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该公告已不存在。', 404)
      const values = validateNotice(input)
      const row = { id: existing?.id ?? newId(), author: existing?.author ?? session.user.name, updatedAt: clock().toISOString(), ...values }
      data.notices = existing ? data.notices.map((item) => (item.id === id ? row : item)) : [row, ...data.notices]
      commit(data, { actor: session.user.username, area: 'notices', detail: `${existing ? '更新' : '新增'}了公告 ${row.title}`, result: 'success' })
      return row
    },
    async deleteNotice(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.noticesWrite)
      const row = data.notices.find((item) => item.id === id)
      if (!row) throw new ApiError('该公告已不存在。', 404)
      data.notices = data.notices.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'notices', detail: `删除了公告 ${row.title}`, result: 'success' })
    },
    async listDepartments() {
      const data = readDatabase()
      authorize(data, permissions.departmentsRead)
      return data.departments
    },
    async saveDepartment(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.departmentsWrite)
      const existing = id ? data.departments.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该部门已不存在。', 404)
      const name = text(input.name, '部门名称', 24)
      const leader = text(input.leader, '负责人', 32)
      const parentId = input.parentId || null
      if (parentId && !data.departments.some((item) => item.id === parentId)) throw new ApiError('上级部门不存在。', 422)
      if (parentId && existing) {
        let cursor: string | null = parentId
        const seen = new Set<string>()
        while (cursor) {
          if (cursor === existing.id || seen.has(cursor)) throw new ApiError('上级部门不能选自己或下级。', 422)
          seen.add(cursor)
          cursor = data.departments.find((item) => item.id === cursor)?.parentId ?? null
        }
      }
      const row = { id: existing?.id ?? newId(), name, leader, parentId, memberCount: integer(input.memberCount, '人数', 0, 9999) }
      data.departments = existing ? data.departments.map((item) => (item.id === id ? row : item)) : [...data.departments, row]
      commit(data, { actor: session.user.username, area: 'departments', detail: `${existing ? '更新' : '新增'}了部门 ${row.name}`, result: 'success' })
      return row
    },
    async deleteDepartment(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.departmentsWrite)
      const row = data.departments.find((item) => item.id === id)
      if (!row) throw new ApiError('该部门已不存在。', 404)
      if (data.departments.some((item) => item.parentId === id)) throw new ApiError('请先调整下级部门。', 409)
      data.departments = data.departments.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'departments', detail: `删除了部门 ${row.name}`, result: 'success' })
    },
    async listDicts() {
      const data = readDatabase()
      authorize(data, permissions.dictsRead)
      return data.dicts
    },
    async saveDict(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.dictsWrite)
      const existing = id ? data.dicts.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该字典项已不存在。', 404)
      const type = text(input.type, '字典类型', 24).toLowerCase()
      const label = text(input.label, '显示名', 24)
      const value = text(input.value, '存储值', 32).toLowerCase()
      if (!/^[a-z][a-z0-9-]{0,31}$/.test(type) || !/^[a-z0-9][a-z0-9_-]{0,31}$/.test(value)) {
        throw new ApiError('类型和存储值请使用小写字母、数字或短横线。', 422)
      }
      if (data.dicts.some((item) => item.id !== id && item.type === type && item.value === value)) throw new ApiError('同一类型下存储值不能重复。', 409)
      const row = { id: existing?.id ?? newId(), type, label, value, enabled: Boolean(input.enabled), locked: existing?.locked ?? false }
      data.dicts = existing ? data.dicts.map((item) => (item.id === id ? row : item)) : [...data.dicts, row]
      commit(data, { actor: session.user.username, area: 'dicts', detail: `${existing ? '更新' : '新增'}了字典 ${row.label}`, result: 'success' })
      return row
    },
    async deleteDict(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.dictsWrite)
      const row = data.dicts.find((item) => item.id === id)
      if (!row) throw new ApiError('该字典项已不存在。', 404)
      if (row.locked) throw new ApiError('内置字典项不能删除。', 403)
      data.dicts = data.dicts.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'dicts', detail: `删除了字典 ${row.label}`, result: 'success' })
    },
    async listSettings() {
      const data = readDatabase()
      authorize(data, permissions.settingsRead)
      return data.settings
    },
    async saveSetting(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.settingsWrite)
      const existing = id ? data.settings.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该参数已不存在。', 404)
      const key = existing?.locked ? existing.key : text(input.key, '参数键', 40).toLowerCase()
      if (!/^[a-z][a-z0-9.]{1,40}$/.test(key)) throw new ApiError('参数键须以小写字母开头，只含小写字母、数字和点。', 422)
      if (data.settings.some((item) => item.id !== id && item.key === key)) throw new ApiError('参数键已存在。', 409)
      const row = {
        id: existing?.id ?? newId(),
        key,
        name: text(input.name, '参数名', 24),
        value: text(input.value, '参数值', 80),
        remark: input.remark.trim().slice(0, 80),
        locked: existing?.locked ?? false,
      }
      data.settings = existing ? data.settings.map((item) => (item.id === id ? row : item)) : [...data.settings, row]
      commit(data, { actor: session.user.username, area: 'settings', detail: `${existing ? '更新' : '新增'}了参数 ${row.name}`, result: 'success' })
      return row
    },
    async deleteSetting(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.settingsWrite)
      const row = data.settings.find((item) => item.id === id)
      if (!row) throw new ApiError('该参数已不存在。', 404)
      if (row.locked) throw new ApiError('内置参数不能删除。', 403)
      data.settings = data.settings.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'settings', detail: `删除了参数 ${row.name}`, result: 'success' })
    },
    async listFiles() {
      const data = readDatabase()
      authorize(data, permissions.filesRead)
      return [...data.files].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    async saveFile(input, id) {
      const data = readDatabase()
      const session = authorize(data, permissions.filesWrite)
      const existing = id ? data.files.find((item) => item.id === id) : undefined
      if (id && !existing) throw new ApiError('该文件记录已不存在。', 404)
      const row = {
        id: existing?.id ?? newId(),
        name: text(input.name, '文件名', 60),
        kind: oneOf<FileKind>(input.kind, ['image', 'sheet', 'doc', 'other'], '文件类型'),
        sizeKb: integer(input.sizeKb, '大小', 1, 1024 * 1024),
        owner: existing?.owner ?? session.user.name,
        createdAt: existing?.createdAt ?? clock().toISOString(),
      }
      data.files = existing ? data.files.map((item) => (item.id === id ? row : item)) : [row, ...data.files]
      commit(data, { actor: session.user.username, area: 'files', detail: `${existing ? '更新' : '登记'}了文件 ${row.name}`, result: 'success' })
      return row
    },
    async deleteFile(id) {
      const data = readDatabase()
      const session = authorize(data, permissions.filesWrite)
      const row = data.files.find((item) => item.id === id)
      if (!row) throw new ApiError('该文件记录已不存在。', 404)
      data.files = data.files.filter((item) => item.id !== id)
      commit(data, { actor: session.user.username, area: 'files', detail: `删除了文件 ${row.name}`, result: 'success' })
    },
    async listInbox() {
      const data = readDatabase()
      const session = authorize(data)
      return data.inbox.filter((item) => item.userId === session.user.id).sort((a, b) => b.at.localeCompare(a.at))
    },
    async markInbox(id) {
      const data = readDatabase()
      const session = authorize(data)
      const row = data.inbox.find((item) => item.id === id && item.userId === session.user.id)
      if (!row) throw new ApiError('这条消息不存在。', 404)
      row.read = true
      touch(data)
    },
    async markAllInbox() {
      const data = readDatabase()
      const session = authorize(data)
      data.inbox.forEach((item) => {
        if (item.userId === session.user.id) item.read = true
      })
      touch(data)
    },
  }
}
