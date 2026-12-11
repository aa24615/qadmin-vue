# 测试

## 运行

```bash
npm test
```

Vitest 配置在 `vitest.config.ts`。环境是 Node，匹配 `src/**/*.test.ts`。不启动浏览器，也不导入 `src/api/index.ts`。

类型检查不在 `npm test` 里：

```bash
npm run typecheck
```

提交前两个都要过。`npm run build` 会再跑一次类型检查。

## 现在覆盖什么

| 文件 | 覆盖 |
| --- | --- |
| `src/core/permission.test.ts` | 空要求视为允许；缺少权限码则拒绝；管理权限补上查看；未知码被丢弃且顺序稳定 |
| `src/core/i18n.test.ts` | 中英文句子一一对应；中文菜单名与模块表一致；文档标题、占位符和登录错误按语言替换 |
| `src/core/csv.test.ts` | CSV 引号转义，以及文件头的 BOM |
| `src/api/demo.test.ts` | 管理员登录并读取用户；错误口令；访客读取用户得到 403；不能删除内置管理员；新建停用账号后不能登录；概览 7 天长度和四个来源 |

这些测试保护的是不依赖 Vue 组件的规则。它们不证明按钮是否渲染、抽屉是否打开。

## 补一条演示接口测试

放在 `src/api/demo.test.ts`，使用独立的内存存储和固定时钟：

```ts
import { describe, expect, it } from 'vitest'
import { memoryStorage } from '@/core/storage'
import { createDemoApi } from './demo'

const demo = createDemoApi(memoryStorage(), () => new Date('2026-12-11T08:00:00+08:00'))

it('运营不能新建用户', async () => {
  await demo.login({ username: 'operator', password: 'qadmin123' })
  await expect(demo.saveUser({
    username: 'newuser',
    name: '新人',
    email: 'newuser@qadmin.local',
    roleId: 'viewer',
    status: 'enabled',
  })).rejects.toMatchObject({ status: 403 })
})
```

断言状态码用 `toMatchObject({ status: 403 })`，这样换文案时测试仍表达「被拒绝」。文案本身是产品的一部分时，再断言 `message`。

## 不在这里做的测试

当前仓库没有浏览器端到端测试。改导航、登录跳转或表格交互时，至少手动走一遍：

1. 访客登录，确认系统菜单不出现，直接打开 `/system/users` 得到 403。
2. 管理员新建一个停用用户，用该账号登录应失败。
3. 切换双轨、侧栏、顶栏，刷新后偏好仍在。
4. `Ctrl/⌘ + K` 能打开运营概览。

如果以后加入浏览器测试，请让它使用独立的存储，不要依赖开发者本机已经登录的演示库。
