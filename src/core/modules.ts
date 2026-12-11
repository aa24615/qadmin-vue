import type { Component } from 'vue'
import { hasPermission, type Permission } from './permission'
import type { IconName } from './icons'

export type ModuleGroup = 'workspace' | 'system' | 'account'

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
  system: { label: '系统', short: '系统' },
  account: { label: '个人', short: '个人' },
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
    path: '/account/preferences',
    name: 'preferences',
    title: '界面偏好',
    description: '调整外观、导航、页签和表格密度。',
    group: 'account',
    icon: 'settings',
    component: () => import('@/pages/account/PreferencesPage.vue'),
  },
]

export function visibleModules(grants: readonly Permission[]) {
  return modules.filter((item) => hasPermission(grants, item.permission))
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
