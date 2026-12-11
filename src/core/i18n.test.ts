import { describe, expect, it } from 'vitest'
import { groupMeta, modules } from './modules'
import { primaryPresets } from './theme'
import { copies, fill, formatDocumentTitle, localeChoices, moduleTitle, normalizeLocale, shellError } from './i18n'

function leaves(tree: unknown, path = ''): Record<string, string> {
  if (typeof tree === 'string') return path ? { [path]: tree } : {}
  if (!tree || typeof tree !== 'object') return {}
  return Object.fromEntries(Object.entries(tree).flatMap(([key, value]) => Object.entries(leaves(value, path ? `${path}.${key}` : key))))
}

describe('i18n', () => {
  const zh = leaves(copies['zh-CN'])
  const en = leaves(copies['en-US'])

  it('默认语言是中文，无法识别的值也回到中文', () => {
    expect(normalizeLocale(undefined)).toBe('zh-CN')
    expect(normalizeLocale('')).toBe('zh-CN')
    expect(normalizeLocale('en')).toBe('zh-CN')
    expect(normalizeLocale('zh-CN')).toBe('zh-CN')
    expect(normalizeLocale('en-US')).toBe('en-US')
    expect(localeChoices.map((item) => item.id)).toEqual(['zh-CN', 'en-US'])
  })

  it('中英文句子一一对应，英文没有空句或中文', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(zh).sort())
    for (const key of Object.keys(zh)) {
      expect(zh[key].trim().length).toBeGreaterThan(0)
      expect(en[key].trim().length).toBeGreaterThan(0)
      expect(en[key]).not.toBe(zh[key])
      expect(en[key]).not.toMatch(/\p{Script=Han}/u)
      expect(en[key].match(/\{(\w+)\}/g) ?? []).toEqual(zh[key].match(/\{(\w+)\}/g) ?? [])
    }
  })

  it('中文菜单名与模块表、分组和主色一致', () => {
    expect(Object.keys(copies['zh-CN'].nav.modules).sort()).toEqual(modules.map((item) => item.name).sort())
    expect(Object.keys(copies['zh-CN'].nav.groups).sort()).toEqual(Object.keys(groupMeta).sort())
    expect(Object.keys(copies['zh-CN'].colors).sort()).toEqual(primaryPresets.map((item) => item.id).sort())
    for (const item of modules) expect(moduleTitle('zh-CN', item.name)).toBe(item.title)
    for (const key of Object.keys(groupMeta) as Array<keyof typeof groupMeta>) {
      expect(copies['zh-CN'].nav.groups[key]).toEqual(groupMeta[key])
      expect(copies['en-US'].nav.groups[key].short.length).toBeLessThanOrEqual(7)
    }
    for (const item of primaryPresets) expect(copies['zh-CN'].colors[item.id]).toBe(item.label)
  })

  it('文档标题和占位符按语言替换', () => {
    expect(formatDocumentTitle('zh-CN', { name: 'overview' })).toBe('运营概览 · QAdmin')
    expect(formatDocumentTitle('en-US', { name: 'overview' })).toBe('Overview · QAdmin')
    expect(formatDocumentTitle('en-US', { name: 'login' })).toBe('Sign in · QAdmin')
    expect(formatDocumentTitle('en-US', { name: 'forbidden' })).toBe('Access denied · QAdmin')
    expect(formatDocumentTitle('zh-CN', { name: 'not-found' })).toBe('页面不存在 · QAdmin')
    expect(formatDocumentTitle('en-US', { name: 'missing', meta: { title: '备用' } })).toBe('备用 · QAdmin')
    expect(formatDocumentTitle('en-US', { name: 'root' })).toBe('QAdmin')
    expect(fill(copies['zh-CN'].lock.hint, { name: '沈知衡' })).toBe('沈知衡，输入密码后继续。')
    expect(fill(copies['en-US'].lock.hint, { name: 'Shen' })).toBe('Shen, enter the password to continue.')
    expect(fill('版本 {version}', { version: '0.1.0' })).toBe('版本 0.1.0')
    expect(fill('保持 {name}', {})).toBe('保持 {name}')
  })

  it('登录和锁屏能看见的错误句子可以换成英文，其余原样留下', () => {
    expect(shellError('en-US', '账号或密码不正确，或该账号已停用。')).toBe(copies['en-US'].errors.credentials)
    expect(shellError('zh-CN', '登录已失效，请重新登录。')).toBe('登录已失效，请重新登录。')
    expect(shellError('en-US', '操作未完成，请稍后重试。')).toBe(copies['en-US'].errors.retry)
    expect(shellError('en-US', '不能删除当前账号或内置管理员。')).toBe('不能删除当前账号或内置管理员。')
  })
})
