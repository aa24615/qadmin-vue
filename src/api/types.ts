import type { Permission } from '@/core/permission'

export type UserStatus = 'enabled' | 'disabled'

export interface UserInput {
  username: string
  name: string
  email: string
  roleId: string
  status: UserStatus
}

export interface User extends UserInput {
  id: string
  createdAt: string
  locked: boolean
}

export interface RoleInput {
  name: string
  description: string
  permissions: Permission[]
}

export interface Role extends RoleInput {
  id: string
  locked: boolean
}

export type RoleOption = Pick<Role, 'id' | 'name'> & { assignable: boolean }
export type RoleRow = Role & { memberCount: number; manageable: boolean }
export type UserDirectory = { items: User[]; roleOptions: RoleOption[] }

export interface Session {
  user: User
  role: RoleOption
  permissions: Permission[]
}

export interface Credentials {
  username: string
  password: string
}

export type CustomerLevel = 'normal' | 'important' | 'strategic'
export type CustomerStatus = 'active' | 'paused'
export interface CustomerInput {
  name: string
  company: string
  phone: string
  level: CustomerLevel
  owner: string
  status: CustomerStatus
}
export interface Customer extends CustomerInput {
  id: string
  createdAt: string
}

export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent'
export type TicketStatus = 'open' | 'processing' | 'done'
export interface TicketInput {
  title: string
  customer: string
  priority: TicketPriority
  status: TicketStatus
  assignee: string
  summary: string
}
export interface Ticket extends TicketInput {
  id: string
  updatedAt: string
}

export type NoticeCategory = 'product' | 'ops' | 'hr'
export type NoticeStatus = 'draft' | 'published'
export interface NoticeInput {
  title: string
  category: NoticeCategory
  status: NoticeStatus
  body: string
}
export interface Notice extends NoticeInput {
  id: string
  author: string
  updatedAt: string
}

export interface DepartmentInput {
  name: string
  parentId: string | null
  leader: string
  memberCount: number
}
export interface Department extends DepartmentInput {
  id: string
}

export interface DictItemInput {
  type: string
  label: string
  value: string
  enabled: boolean
}
export interface DictItem extends DictItemInput {
  id: string
  locked: boolean
}

export interface SettingInput {
  key: string
  name: string
  value: string
  remark: string
}
export interface Setting extends SettingInput {
  id: string
  locked: boolean
}

export type FileKind = 'image' | 'sheet' | 'doc' | 'other'
export interface FileRecordInput {
  name: string
  kind: FileKind
  sizeKb: number
}
export interface FileRecord extends FileRecordInput {
  id: string
  owner: string
  createdAt: string
}

export interface InboxMessage {
  id: string
  userId: string
  title: string
  body: string
  read: boolean
  at: string
}

export const activityAreas = {
  session: '会话',
  users: '用户',
  roles: '角色',
  customers: '客户',
  tickets: '工单',
  notices: '公告',
  files: '文件',
  departments: '部门',
  dicts: '字典',
  settings: '参数',
  contacts: '联系人',
  follows: '跟进',
  contracts: '合同',
  products: '产品',
  orders: '订单',
  payments: '收款',
  articles: '文章',
  banners: '轮播',
  positions: '岗位',
  staff: '员工',
  jobs: '任务',
} as const

export type ActivityArea = keyof typeof activityAreas

export interface RecordRow {
  id: string
  [key: string]: string | number
}

export interface Activity {
  id: string
  at: string
  actor: string
  area: ActivityArea
  detail: string
  result: 'success' | 'failure'
}

export type DashboardRange = 7 | 30

export interface DashboardPoint {
  date: string
  visits: number
  requests: number
  failed: number
}

export interface DashboardData {
  range: DashboardRange
  trend: DashboardPoint[]
  sources: { name: string; visits: number }[]
  previousVisits: number
  totalUsers: number
  enabledUsers: number
}

export interface AdminApi {
  getSession(signal?: AbortSignal): Promise<Session | null>
  login(credentials: Credentials): Promise<Session>
  logout(): Promise<void>
  getDashboard(range: DashboardRange, signal?: AbortSignal): Promise<DashboardData>
  listUsers(signal?: AbortSignal): Promise<UserDirectory>
  saveUser(input: UserInput, id?: string): Promise<User>
  deleteUser(id: string): Promise<void>
  listRoles(signal?: AbortSignal): Promise<RoleRow[]>
  saveRole(input: RoleInput, id?: string): Promise<Role>
  deleteRole(id: string): Promise<void>
  listActivity(signal?: AbortSignal): Promise<Activity[]>
  listCustomers(signal?: AbortSignal): Promise<Customer[]>
  saveCustomer(input: CustomerInput, id?: string): Promise<Customer>
  deleteCustomer(id: string): Promise<void>
  listTickets(signal?: AbortSignal): Promise<Ticket[]>
  saveTicket(input: TicketInput, id?: string): Promise<Ticket>
  deleteTicket(id: string): Promise<void>
  listNotices(signal?: AbortSignal): Promise<Notice[]>
  saveNotice(input: NoticeInput, id?: string): Promise<Notice>
  deleteNotice(id: string): Promise<void>
  listDepartments(signal?: AbortSignal): Promise<Department[]>
  saveDepartment(input: DepartmentInput, id?: string): Promise<Department>
  deleteDepartment(id: string): Promise<void>
  listDicts(signal?: AbortSignal): Promise<DictItem[]>
  saveDict(input: DictItemInput, id?: string): Promise<DictItem>
  deleteDict(id: string): Promise<void>
  listSettings(signal?: AbortSignal): Promise<Setting[]>
  saveSetting(input: SettingInput, id?: string): Promise<Setting>
  deleteSetting(id: string): Promise<void>
  listFiles(signal?: AbortSignal): Promise<FileRecord[]>
  saveFile(input: FileRecordInput, id?: string): Promise<FileRecord>
  deleteFile(id: string): Promise<void>
  listInbox(signal?: AbortSignal): Promise<InboxMessage[]>
  markInbox(id: string): Promise<void>
  markAllInbox(): Promise<void>
  listHiddenMenus(signal?: AbortSignal): Promise<string[]>
  setMenuVisible(path: string, visible: boolean): Promise<string[]>
  updateProfile(input: { name: string; email: string }): Promise<Session>
  listRecords(resource: string, signal?: AbortSignal): Promise<RecordRow[]>
  saveRecord(resource: string, input: Record<string, string | number>, id?: string): Promise<RecordRow>
  deleteRecord(resource: string, id: string): Promise<void>
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : '操作未完成，请稍后重试。'
}
