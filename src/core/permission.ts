export const permissions = {
  usersRead: 'users:read',
  usersWrite: 'users:write',
  rolesRead: 'roles:read',
  rolesWrite: 'roles:write',
  auditRead: 'audit:read',
  customersRead: 'customers:read',
  customersWrite: 'customers:write',
  ticketsRead: 'tickets:read',
  ticketsWrite: 'tickets:write',
  noticesRead: 'notices:read',
  noticesWrite: 'notices:write',
  departmentsRead: 'departments:read',
  departmentsWrite: 'departments:write',
  dictsRead: 'dicts:read',
  dictsWrite: 'dicts:write',
  settingsRead: 'settings:read',
  settingsWrite: 'settings:write',
  filesRead: 'files:read',
  filesWrite: 'files:write',
  contactsRead: 'contacts:read',
  contactsWrite: 'contacts:write',
  followsRead: 'follows:read',
  followsWrite: 'follows:write',
  contractsRead: 'contracts:read',
  contractsWrite: 'contracts:write',
  productsRead: 'products:read',
  productsWrite: 'products:write',
  ordersRead: 'orders:read',
  ordersWrite: 'orders:write',
  paymentsRead: 'payments:read',
  paymentsWrite: 'payments:write',
  articlesRead: 'articles:read',
  articlesWrite: 'articles:write',
  bannersRead: 'banners:read',
  bannersWrite: 'banners:write',
  positionsRead: 'positions:read',
  positionsWrite: 'positions:write',
  staffRead: 'staff:read',
  staffWrite: 'staff:write',
  jobsRead: 'jobs:read',
  jobsWrite: 'jobs:write',
  menusRead: 'menus:read',
} as const

export type Permission = (typeof permissions)[keyof typeof permissions]

export interface PermissionGroup {
  label: string
  read: Permission
  write?: Permission
}

export const permissionGroups: readonly PermissionGroup[] = [
  { label: '客户档案', read: permissions.customersRead, write: permissions.customersWrite },
  { label: '联系人', read: permissions.contactsRead, write: permissions.contactsWrite },
  { label: '跟进记录', read: permissions.followsRead, write: permissions.followsWrite },
  { label: '合同', read: permissions.contractsRead, write: permissions.contractsWrite },
  { label: '产品', read: permissions.productsRead, write: permissions.productsWrite },
  { label: '订单', read: permissions.ordersRead, write: permissions.ordersWrite },
  { label: '收款', read: permissions.paymentsRead, write: permissions.paymentsWrite },
  { label: '服务工单', read: permissions.ticketsRead, write: permissions.ticketsWrite },
  { label: '通知公告', read: permissions.noticesRead, write: permissions.noticesWrite },
  { label: '文章', read: permissions.articlesRead, write: permissions.articlesWrite },
  { label: '轮播', read: permissions.bannersRead, write: permissions.bannersWrite },
  { label: '文件登记', read: permissions.filesRead, write: permissions.filesWrite },
  { label: '部门组织', read: permissions.departmentsRead, write: permissions.departmentsWrite },
  { label: '岗位', read: permissions.positionsRead, write: permissions.positionsWrite },
  { label: '员工档案', read: permissions.staffRead, write: permissions.staffWrite },
  { label: '用户管理', read: permissions.usersRead, write: permissions.usersWrite },
  { label: '角色权限', read: permissions.rolesRead, write: permissions.rolesWrite },
  { label: '数据字典', read: permissions.dictsRead, write: permissions.dictsWrite },
  { label: '系统参数', read: permissions.settingsRead, write: permissions.settingsWrite },
  { label: '定时任务', read: permissions.jobsRead, write: permissions.jobsWrite },
  { label: '菜单', read: permissions.menusRead },
  { label: '操作日志', read: permissions.auditRead },
]

export const allPermissions = Object.values(permissions)

export function hasPermission(grants: readonly Permission[] | undefined, required?: Permission) {
  return required === undefined || Boolean(grants?.includes(required))
}

export function normalizePermissions(input: readonly unknown[]): Permission[] {
  const selected = new Set(input)
  for (const group of permissionGroups) {
    if (group.write && selected.has(group.write)) selected.add(group.read)
  }
  return allPermissions.filter((permission) => selected.has(permission))
}
