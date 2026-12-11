import { allPermissions, permissions, type Permission } from '@/core/permission'
import { seedBundles } from '@/core/resources'
import { formatIsoDate } from '@/core/format'
import type { Activity, Customer, DashboardData, DashboardRange, Department, DictItem, FileRecord, InboxMessage, Notice, RecordRow, Role, Setting, Ticket, User } from './types'

export const operatorPermissions: Permission[] = [
  permissions.usersRead,
  permissions.auditRead,
  permissions.customersRead,
  permissions.ticketsRead,
  permissions.ticketsWrite,
  permissions.noticesRead,
  permissions.filesRead,
  permissions.contactsRead,
  permissions.followsRead,
  permissions.followsWrite,
  permissions.productsRead,
  permissions.ordersRead,
  permissions.articlesRead,
]

export const demoPassword = 'qadmin123'
export const demoDataKey = 'qadmin-vue.demo'
export const demoSessionKey = 'qadmin-vue.session'

export interface DemoDatabase {
  version: 1 | 2
  users: User[]
  roles: Role[]
  activities: Activity[]
  customers: Customer[]
  tickets: Ticket[]
  notices: Notice[]
  departments: Department[]
  dicts: DictItem[]
  settings: Setting[]
  files: FileRecord[]
  inbox: InboxMessage[]
  bundles: Record<string, RecordRow[]>
  hiddenPaths: string[]
}

export function seedDatabase(now: Date): DemoDatabase {
  const ago = (days: number, minutes = 0) => new Date(now.getTime() - (days * 24 * 60 + minutes) * 60_000).toISOString()
  const roles: Role[] = [
    { id: 'admin', name: '管理员', description: '可以管理全部业务和系统配置。', permissions: allPermissions, locked: true },
    { id: 'operator', name: '运营', description: '可以跟进客户、处理工单，并查看产品、订单、文章、公告和文件。', permissions: operatorPermissions, locked: false },
    { id: 'viewer', name: '访客', description: '只能使用概览、工作台、消息和界面偏好。', permissions: [], locked: false },
  ]
  const members: [string, string, string, User['status']][] = [
    ['admin', '沈知衡', 'admin', 'enabled'],
    ['operator', '周予安', 'operator', 'enabled'],
    ['viewer', '陈见山', 'viewer', 'enabled'],
    ['linjia', '林佳', 'operator', 'enabled'],
    ['heqing', '何清和', 'viewer', 'enabled'],
    ['xuzhi', '许知衡', 'operator', 'disabled'],
    ['jiangyu', '江屿', 'viewer', 'enabled'],
    ['shenzhuo', '沈酌', 'operator', 'enabled'],
  ]
  const users = members.map(([username, name, roleId, status], index) => ({
    id: `u-${username}`,
    username,
    name,
    roleId,
    status,
    email: `${username}@qadmin.local`,
    createdAt: ago(36 - index * 4, 20),
    locked: username === 'admin',
  }))
  return {
    version: 2,
    roles,
    users,
    activities: [
      { id: 'a-1', at: ago(0, 26), actor: 'admin', area: 'users', detail: '更新了成员 林佳', result: 'success' },
      { id: 'a-2', at: ago(0, 70), actor: 'operator', area: 'session', detail: '登录 QAdmin', result: 'success' },
      { id: 'a-3', at: ago(0, 140), actor: 'admin', area: 'roles', detail: '更新了角色 运营', result: 'success' },
      { id: 'a-4', at: ago(1, 15), actor: 'admin', area: 'users', detail: '新增了成员 沈酌', result: 'success' },
      { id: 'a-5', at: ago(1, 90), actor: 'viewer', area: 'session', detail: '登录校验未通过', result: 'failure' },
      { id: 'a-6', at: ago(2, 40), actor: 'admin', area: 'users', detail: '停用了成员 许知衡', result: 'success' },
      { id: 'a-7', at: ago(3, 10), actor: 'operator', area: 'session', detail: '退出 QAdmin', result: 'success' },
    ],
    customers: [
      { id: 'c-1', name: '顾明川', company: '澄象科技', phone: '13800001101', level: 'strategic', owner: '周予安', status: 'active', createdAt: ago(20) },
      { id: 'c-2', name: '唐小满', company: '北窗设计', phone: '13800001102', level: 'important', owner: '林佳', status: 'active', createdAt: ago(16) },
      { id: 'c-3', name: '叶信', company: '江屿零售', phone: '13800001103', level: 'normal', owner: '何清和', status: 'active', createdAt: ago(12) },
      { id: 'c-4', name: '苏晚宁', company: '晚宁咨询', phone: '13800001104', level: 'important', owner: '周予安', status: 'paused', createdAt: ago(9) },
      { id: 'c-5', name: '许知衡', company: '知衡实验', phone: '13800001105', level: 'normal', owner: '林佳', status: 'active', createdAt: ago(6) },
      { id: 'c-6', name: '沈酌', company: '酌见文化', phone: '13800001106', level: 'strategic', owner: '沈知衡', status: 'active', createdAt: ago(3) },
    ],
    tickets: [
      { id: 't-1', title: '账单导出缺少本月数据', customer: '澄象科技', priority: 'high', status: 'processing', assignee: '周予安', summary: '财务需要 12 月对账文件。', updatedAt: ago(0, 40) },
      { id: 't-2', title: '成员邀请邮件进垃圾箱', customer: '北窗设计', priority: 'normal', status: 'open', assignee: '林佳', summary: '新同事收不到邀请。', updatedAt: ago(0, 90) },
      { id: 't-3', title: '希望增加部门筛选', customer: '江屿零售', priority: 'low', status: 'open', assignee: '何清和', summary: '门店多，列表不好找。', updatedAt: ago(1, 20) },
      { id: 't-4', title: '公告封面显示变形', customer: '晚宁咨询', priority: 'normal', status: 'done', assignee: '周予安', summary: '已改为固定比例。', updatedAt: ago(2) },
      { id: 't-5', title: '登录后偶发回到首页', customer: '知衡实验', priority: 'urgent', status: 'processing', assignee: '沈知衡', summary: '集中在刷新权限之后。', updatedAt: ago(1, 80) },
      { id: 't-6', title: '导出的表格打不开', customer: '酌见文化', priority: 'high', status: 'done', assignee: '林佳', summary: '补了表头编码。', updatedAt: ago(4) },
    ],
    notices: [
      { id: 'n-1', title: '十二月值班安排', category: 'ops', status: 'published', body: '工作日 9:00–18:30 有人值守。紧急问题走工单，并标成紧急。', author: '周予安', updatedAt: ago(1) },
      { id: 'n-2', title: '客户档案字段说明', category: 'product', status: 'published', body: '级别只表示跟进优先级，不代表合同金额。', author: '林佳', updatedAt: ago(3) },
      { id: 'n-3', title: '年会报名将于周五截止', category: 'hr', status: 'draft', body: '请各部门负责人统计人数后再发布。', author: '沈知衡', updatedAt: ago(0, 30) },
      { id: 'n-4', title: '演示数据可以恢复', category: 'product', status: 'published', body: '界面偏好里可以恢复初始演示数据，个人待办不会被清掉。', author: '沈知衡', updatedAt: ago(6) },
    ],
    departments: [
      { id: 'd-root', name: '总部', parentId: null, leader: '沈知衡', memberCount: 8 },
      { id: 'd-product', name: '产品', parentId: 'd-root', leader: '周予安', memberCount: 3 },
      { id: 'd-ops', name: '运营', parentId: 'd-root', leader: '林佳', memberCount: 4 },
      { id: 'd-success', name: '客户成功', parentId: 'd-ops', leader: '何清和', memberCount: 2 },
    ],
    dicts: [
      { id: 'dict-1', type: 'region', label: '华东', value: 'east', enabled: true, locked: true },
      { id: 'dict-2', type: 'region', label: '华北', value: 'north', enabled: true, locked: true },
      { id: 'dict-3', type: 'region', label: '华南', value: 'south', enabled: true, locked: false },
      { id: 'dict-4', type: 'channel', label: '官网', value: 'web', enabled: true, locked: true },
      { id: 'dict-5', type: 'channel', label: '转介绍', value: 'referral', enabled: true, locked: false },
      { id: 'dict-6', type: 'channel', label: '活动', value: 'event', enabled: false, locked: false },
    ],
    settings: [
      { id: 's-name', key: 'site.name', name: '站点名称', value: 'QAdmin', remark: '显示在登录页和浏览器标题旁。', locked: true },
      { id: 's-hours', key: 'session.hours', name: '会话小时数', value: '12', remark: '真实接口自行决定是否采用。', locked: true },
      { id: 's-upload', key: 'upload.maxMb', name: '文件大小上限', value: '20', remark: '单位 MB，文件页只登记信息。', locked: false },
      { id: 's-welcome', key: 'inbox.welcome', name: '欢迎语', value: '把今天要处理的事放在工作台。', remark: '新成员第一次进入时可见。', locked: false },
    ],
    files: [
      { id: 'f-1', name: '十二月值班表.xlsx', kind: 'sheet', sizeKb: 186, owner: '周予安', createdAt: ago(2) },
      { id: 'f-2', name: '客户跟进记录.pdf', kind: 'doc', sizeKb: 940, owner: '林佳', createdAt: ago(5) },
      { id: 'f-3', name: '公告封面.png', kind: 'image', sizeKb: 420, owner: '何清和', createdAt: ago(1, 50) },
      { id: 'f-4', name: '权限码说明.md', kind: 'doc', sizeKb: 18, owner: '沈知衡', createdAt: ago(8) },
    ],
    inbox: [
      { id: 'i-1', userId: 'u-admin', title: '有一张紧急工单', body: '知衡实验反馈登录后会回到首页，已分给你。', read: false, at: ago(0, 50) },
      { id: 'i-2', userId: 'u-admin', title: '年会公告还是草稿', body: '人事公告写好了，确认人数后再发布。', read: false, at: ago(0, 80) },
      { id: 'i-3', userId: 'u-operator', title: '澄象科技的账单还没关单', body: '导出问题仍在处理中。', read: false, at: ago(0, 45) },
      { id: 'i-4', userId: 'u-operator', title: '北窗设计邀请邮件', body: '新工单待你领取。', read: true, at: ago(1) },
      { id: 'i-5', userId: 'u-viewer', title: '欢迎使用工作台', body: '待办只保存在这台浏览器，换一台就看不到。', read: false, at: ago(2) },
    ],
    bundles: seedBundles(),
    hiddenPaths: [],
  }
}

function point(now: Date, age: number) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - age)
  const base = [860, 1240, 1310, 1180, 1460, 1680, 1090][date.getDay()]
  const visits = Math.max(120, base - age * 6 + ((age * 29) % 140))
  return {
    date: formatIsoDate(date),
    visits,
    requests: Math.round(visits * 0.58),
    failed: 1 + ((age * 3) % 6),
  }
}

export function sampleDashboard(range: DashboardRange, now: Date, users: User[]): DashboardData {
  const trend = Array.from({ length: range }, (_, index) => point(now, range - 1 - index))
  const previousVisits = Array.from({ length: range }, (_, index) => point(now, range + index)).reduce((sum, item) => sum + item.visits, 0)
  const total = trend.reduce((sum, item) => sum + item.visits, 0)
  const direct = Math.round(total * 0.47)
  const inside = Math.round(total * 0.28)
  const search = Math.round(total * 0.15)
  return {
    range,
    trend,
    previousVisits,
    sources: [
      { name: '直接访问', visits: direct },
      { name: '站内跳转', visits: inside },
      { name: '检索进入', visits: search },
      { name: '其他来源', visits: Math.max(0, total - direct - inside - search) },
    ],
    totalUsers: users.length,
    enabledUsers: users.filter((user) => user.status === 'enabled').length,
  }
}
