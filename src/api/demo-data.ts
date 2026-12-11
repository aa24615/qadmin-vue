import { allPermissions, permissions } from '@/core/permission'
import { formatIsoDate } from '@/core/format'
import type { Activity, DashboardData, DashboardRange, Role, User } from './types'

export const demoPassword = 'qadmin123'
export const demoDataKey = 'qadmin-vue.demo'
export const demoSessionKey = 'qadmin-vue.session'

export interface DemoDatabase {
  version: 1
  users: User[]
  roles: Role[]
  activities: Activity[]
}

export function seedDatabase(now: Date): DemoDatabase {
  const ago = (days: number, minutes = 0) => new Date(now.getTime() - (days * 24 * 60 + minutes) * 60_000).toISOString()
  const roles: Role[] = [
    { id: 'admin', name: '管理员', description: '可以管理用户、角色，并查看全部日志。', permissions: allPermissions, locked: true },
    { id: 'operator', name: '运营', description: '可以查看成员和操作日志，不能修改配置。', permissions: [permissions.usersRead, permissions.auditRead], locked: false },
    { id: 'viewer', name: '访客', description: '只能使用概览、工作台和界面偏好。', permissions: [], locked: false },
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
  return {
    version: 1,
    roles,
    users: members.map(([username, name, roleId, status], index) => ({
      id: `u-${username}`,
      username,
      name,
      roleId,
      status,
      email: `${username}@qadmin.local`,
      createdAt: ago(36 - index * 4, 20),
      locked: username === 'admin',
    })),
    activities: [
      { id: 'a-1', at: ago(0, 26), actor: 'admin', area: 'users', detail: '更新了成员 林佳', result: 'success' },
      { id: 'a-2', at: ago(0, 70), actor: 'operator', area: 'session', detail: '登录 QAdmin', result: 'success' },
      { id: 'a-3', at: ago(0, 140), actor: 'admin', area: 'roles', detail: '更新了角色 运营', result: 'success' },
      { id: 'a-4', at: ago(1, 15), actor: 'admin', area: 'users', detail: '新增了成员 沈酌', result: 'success' },
      { id: 'a-5', at: ago(1, 90), actor: 'viewer', area: 'session', detail: '登录校验未通过', result: 'failure' },
      { id: 'a-6', at: ago(2, 40), actor: 'admin', area: 'users', detail: '停用了成员 许知衡', result: 'success' },
      { id: 'a-7', at: ago(3, 10), actor: 'operator', area: 'session', detail: '退出 QAdmin', result: 'success' },
    ],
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
