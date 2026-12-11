import { describe, expect, it } from 'vitest'
import { hasPermission, normalizePermissions, permissions } from './permission'

describe('permission', () => {
  it('未声明要求时视为允许', () => {
    expect(hasPermission([], undefined)).toBe(true)
  })

  it('缺少权限码时拒绝', () => {
    expect(hasPermission([permissions.usersRead], permissions.usersWrite)).toBe(false)
  })

  it('管理权限自动带上查看权限', () => {
    expect(normalizePermissions([permissions.rolesWrite])).toEqual([
      permissions.rolesRead,
      permissions.rolesWrite,
    ])
  })

  it('忽略未知权限码并保持固定顺序', () => {
    expect(normalizePermissions(['nope', permissions.auditRead, permissions.usersWrite])).toEqual([
      permissions.usersRead,
      permissions.usersWrite,
      permissions.auditRead,
    ])
  })
})
