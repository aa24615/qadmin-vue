export const permissions = {
  usersRead: 'users:read',
  usersWrite: 'users:write',
  rolesRead: 'roles:read',
  rolesWrite: 'roles:write',
  auditRead: 'audit:read',
} as const

export type Permission = (typeof permissions)[keyof typeof permissions]

export interface PermissionGroup {
  label: string
  read: Permission
  write?: Permission
}

export const permissionGroups: readonly PermissionGroup[] = [
  { label: '用户管理', read: permissions.usersRead, write: permissions.usersWrite },
  { label: '角色权限', read: permissions.rolesRead, write: permissions.rolesWrite },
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
