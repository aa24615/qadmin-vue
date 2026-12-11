import { describe, expect, it } from 'vitest'
import { memoryStorage } from '@/core/storage'
import { permissions } from '@/core/permission'
import { createDemoApi } from './demo'
import { ApiError } from './types'

const clock = () => new Date('2026-12-11T08:00:00+08:00')

function api() {
  return createDemoApi(memoryStorage(), clock)
}

describe('demo api', () => {
  it('管理员可以登录并读取用户', async () => {
    const demo = api()
    const session = await demo.login({ username: 'admin', password: 'qadmin123' })
    expect(session.user.name).toBe('沈知衡')
    expect(session.permissions).toContain(permissions.usersWrite)
    const directory = await demo.listUsers()
    expect(directory.items.length).toBeGreaterThan(3)
  })

  it('错误密码会失败', async () => {
    const demo = api()
    await expect(demo.login({ username: 'admin', password: 'nope' })).rejects.toBeInstanceOf(ApiError)
  })

  it('访客不能读取用户目录', async () => {
    const demo = api()
    await demo.login({ username: 'viewer', password: 'qadmin123' })
    await expect(demo.listUsers()).rejects.toMatchObject({ status: 403 })
  })

  it('不能删除内置管理员', async () => {
    const demo = api()
    await demo.login({ username: 'admin', password: 'qadmin123' })
    await expect(demo.deleteUser('u-admin')).rejects.toMatchObject({ status: 403 })
  })

  it('可以新增成员，停用账号不能登录', async () => {
    const demo = api()
    await demo.login({ username: 'admin', password: 'qadmin123' })
    const created = await demo.saveUser({
      username: 'yanli',
      name: '严里',
      email: 'yanli@qadmin.local',
      roleId: 'viewer',
      status: 'disabled',
    })
    expect(created.username).toBe('yanli')
    await demo.logout()
    await expect(demo.login({ username: 'yanli', password: 'qadmin123' })).rejects.toMatchObject({ status: 401 })
  })

  it('访客不能查看客户，管理员可以', async () => {
    const visitor = api()
    await visitor.login({ username: 'viewer', password: 'qadmin123' })
    await expect(visitor.listCustomers()).rejects.toMatchObject({ status: 403 })
    const admin = api()
    await admin.login({ username: 'admin', password: 'qadmin123' })
    const customers = await admin.listCustomers()
    expect(customers.length).toBeGreaterThan(3)
    const inbox = await admin.listInbox()
    expect(inbox.every((item) => item.userId === 'u-admin')).toBe(true)
    expect((await admin.listRecords('products')).length).toBeGreaterThan(2)
    await expect(visitor.listRecords('contracts')).rejects.toMatchObject({ status: 403 })
  })

  it('概览区间长度与请求一致', async () => {
    const demo = api()
    await demo.login({ username: 'viewer', password: 'qadmin123' })
    const data = await demo.getDashboard(7)
    expect(data.trend).toHaveLength(7)
    expect(data.sources.length).toBe(4)
  })
})
