import type { Component } from 'vue'
import { hasPermission, type Permission } from './permission'
import type { IconName } from './icons'
import { resources, type ResourceDef } from './resources'

export type ModuleGroup = 'workspace' | 'business' | 'trade' | 'content' | 'org' | 'system' | 'account'

export interface AdminModule {
  path: string
  name: string
  title: string
  description: string
  group: ModuleGroup
  icon: IconName
  permission?: Permission
  pinned?: boolean
  component: () => Promise<{ default: Component }>
}

export const groupMeta: Record<ModuleGroup, { label: string; short: string }> = {
  workspace: { label: '工作空间', short: '工作' },
  business: { label: '业务', short: '业务' },
  trade: { label: '交易', short: '交易' },
  content: { label: '内容', short: '内容' },
  org: { label: '组织', short: '组织' },
  system: { label: '系统', short: '系统' },
  account: { label: '个人', short: '个人' },
}

const recordPage = () => import('@/pages/common/RecordsPage.vue')

function fromResource(item: ResourceDef): AdminModule {
  return {
    path: item.path,
    name: item.key,
    title: item.title,
    description: item.description,
    group: item.group,
    icon: item.icon,
    permission: item.read,
    component: recordPage,
  }
}

export const modules: readonly AdminModule[] = [
  {
    path: '/overview',
    name: 'overview',
    title: '运营概览',
    description: '查看访问、请求和成员规模。',
    group: 'workspace',
    icon: 'gauge',
    pinned: true,
    component: () => import('@/pages/overview/OverviewPage.vue'),
  },
  {
    path: '/workspace',
    name: 'workspace',
    title: '个人工作台',
    description: '记下待办，并进入常用功能。',
    group: 'workspace',
    icon: 'grid',
    component: () => import('@/pages/workspace/WorkspacePage.vue'),
  },
  {
    path: '/inbox',
    name: 'inbox',
    title: '消息',
    description: '查看发给自己的提醒。',
    group: 'workspace',
    icon: 'mail',
    component: () => import('@/pages/inbox/InboxPage.vue'),
  },
  {
    path: '/crm/customers',
    name: 'customers',
    title: '客户档案',
    description: '记录客户、公司和跟进负责人。',
    group: 'business',
    icon: 'business',
    permission: 'customers:read',
    component: () => import('@/pages/crm/CustomersPage.vue'),
  },
  ...resources.filter((item) => item.group === 'business').map(fromResource),
  {
    path: '/service/tickets',
    name: 'tickets',
    title: '服务工单',
    description: '跟进客户问题，直到处理完成。',
    group: 'business',
    icon: 'clipboard',
    permission: 'tickets:read',
    component: () => import('@/pages/service/TicketsPage.vue'),
  },
  ...resources.filter((item) => item.group === 'trade').map(fromResource),
  {
    path: '/content/notices',
    name: 'notices',
    title: '通知公告',
    description: '编写草稿，确认后再发布。',
    group: 'content',
    icon: 'megaphone',
    permission: 'notices:read',
    component: () => import('@/pages/content/NoticesPage.vue'),
  },
  ...resources.filter((item) => item.group === 'content').map(fromResource),
  {
    path: '/files',
    name: 'files',
    title: '文件登记',
    description: '登记文件名称和大小，不保存文件本体。',
    group: 'content',
    icon: 'folder',
    permission: 'files:read',
    component: () => import('@/pages/files/FilesPage.vue'),
  },
  {
    path: '/org/departments',
    name: 'departments',
    title: '部门组织',
    description: '维护部门和上下级关系。',
    group: 'org',
    icon: 'network',
    permission: 'departments:read',
    component: () => import('@/pages/org/DepartmentsPage.vue'),
  },
  ...resources.filter((item) => item.group === 'org').map(fromResource),
  {
    path: '/system/users',
    name: 'users',
    title: '用户管理',
    description: '管理登录账号、角色和启用状态。',
    group: 'system',
    icon: 'users',
    permission: 'users:read',
    component: () => import('@/pages/system/UsersPage.vue'),
  },
  {
    path: '/system/roles',
    name: 'roles',
    title: '角色权限',
    description: '决定每个岗位能看什么、能改什么。',
    group: 'system',
    icon: 'shield',
    permission: 'roles:read',
    component: () => import('@/pages/system/RolesPage.vue'),
  },
  {
    path: '/system/dicts',
    name: 'dicts',
    title: '数据字典',
    description: '维护下拉选项的类型、显示名和存储值。',
    group: 'system',
    icon: 'book',
    permission: 'dicts:read',
    component: () => import('@/pages/system/DictsPage.vue'),
  },
  {
    path: '/system/settings',
    name: 'settings',
    title: '系统参数',
    description: '保存站点名称、会话和上传限制等参数。',
    group: 'system',
    icon: 'options',
    permission: 'settings:read',
    component: () => import('@/pages/system/SettingsPage.vue'),
  },
  ...resources.filter((item) => item.group === 'system').map(fromResource),
  {
    path: '/system/menus',
    name: 'menus',
    title: '菜单',
    description: '当前账号能看到的导航，以及全部已登记页面。',
    group: 'system',
    icon: 'list',
    permission: 'menus:read',
    component: () => import('@/pages/system/MenusPage.vue'),
  },
  {
    path: '/system/audit',
    name: 'audit',
    title: '操作日志',
    description: '回溯登录、用户和角色的变更。',
    group: 'system',
    icon: 'audit',
    permission: 'audit:read',
    component: () => import('@/pages/system/AuditPage.vue'),
  },
  {
    path: '/system/login-logs',
    name: 'loginLogs',
    title: '登录日志',
    description: '只看登录和退出，来自操作日志里的会话记录。',
    group: 'system',
    icon: 'login',
    permission: 'audit:read',
    component: () => import('@/pages/system/LoginLogsPage.vue'),
  },
  {
    path: '/account/profile',
    name: 'profile',
    title: '个人中心',
    description: '修改自己的姓名和邮箱。',
    group: 'account',
    icon: 'person',
    component: () => import('@/pages/account/ProfilePage.vue'),
  },
  {
    path: '/account/preferences',
    name: 'preferences',
    title: '界面偏好',
    description: '调整外观、导航、页签和表格密度。',
    group: 'account',
    icon: 'settings',
    component: () => import('@/pages/account/PreferencesPage.vue'),
  },
]

export const protectedPaths = ['/overview', '/inbox', '/account/profile', '/account/preferences', '/system/menus']

export function visibleModules(grants: readonly Permission[], hidden: readonly string[] = []) {
  const hiddenSet = new Set(hidden)
  return modules.filter((item) => hasPermission(grants, item.permission) && (protectedPaths.includes(item.path) || !hiddenSet.has(item.path)))
}

export function moduleByPath(path: string) {
  const normalized = path.replace(/\/+$/, '') || '/'
  return modules.find((item) => item.path === normalized)
}

export function landingPath(grants: readonly Permission[]) {
  const list = visibleModules(grants)
  return list.find((item) => item.pinned)?.path ?? list[0]?.path ?? '/403'
}

export function groupedModules(list: readonly AdminModule[]) {
  return (Object.keys(groupMeta) as ModuleGroup[])
    .map((key) => ({ key, ...groupMeta[key], items: list.filter((item) => item.group === key) }))
    .filter((group) => group.items.length > 0)
}
