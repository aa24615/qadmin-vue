# 演示数据

演示模式让前端在没有服务端时完成登录、权限和管理流程。它不是一套可上线的账号系统。安全边界见 [SECURITY.md](../SECURITY.md)。

## 何时启用

`src/api/index.ts` 在 `VITE_API_BASE_URL` 为空时调用 `createDemoApi(browserStorage)`。此时 `demoMode` 为真，登录页显示三个演示账号，界面偏好里出现「恢复初始数据」。

## 存在浏览器里的键

| 键 | 内容 |
| --- | --- |
| `qadmin-vue.demo` | 用户、角色、日志的 JSON |
| `qadmin-vue.session` | 当前用户 id |
| `qadmin-vue.prefs` | 界面偏好，不属于演示库 |
| `qadmin-vue.todos.${userId}` | 个人待办，不属于演示库 |

恢复初始数据只删除 `qadmin-vue.demo`，然后整页刷新。下次读取时发现结构不合法，会重新 `seedDatabase` 并写回。会话 id 如果仍然是 `u-admin` 这类种子 id，刷新后会保持登录。待办和偏好不动。

## 数据库形状

```ts
interface DemoDatabase {
  version: 1
  users: User[]
  roles: Role[]
  activities: Activity[]
}
```

`version` 为 1 或 2，且用户、角色、日志三个数组都在，就会继续使用。缺少客户、工单或 `bundles` 里的新产品、订单等列表时，会补上初始数据，不会清掉已有用户。三个核心数组缺失时才整库重播。内置管理员会补齐新增权限码。内置运营角色会同步成当前默认权限。

## 种子账号

密码不写进数据库。`demoPassword` 是 `qadmin123`，所有启用账号共用它，包括后来新建的用户。

| 用户 id | 账号 | 姓名 | 角色 | 状态 | 锁定 |
| --- | --- | --- | --- | --- | --- |
| `u-admin` | admin | 沈知衡 | 管理员 | 启用 | 是 |
| `u-operator` | operator | 周予安 | 运营 | 启用 | 否 |
| `u-viewer` | viewer | 陈见山 | 访客 | 启用 | 否 |
| `u-linjia` | linjia | 林佳 | 运营 | 启用 | 否 |
| `u-heqing` | heqing | 何清和 | 访客 | 启用 | 否 |
| `u-xuzhi` | xuzhi | 许知衡 | 运营 | 停用 | 否 |
| `u-jiangyu` | jiangyu | 江屿 | 访客 | 启用 | 否 |
| `u-shenzhuo` | shenzhuo | 沈酌 | 运营 | 启用 | 否 |

邮箱是 `${username}@qadmin.local`。停用的许知衡不能登录，用来在用户列表里看到「停用」。

角色 id 是 `admin`、`operator`、`viewer`。管理员角色锁定。

日志有 7 条种子记录，覆盖成功和失败。登录、退出和用户、角色的写操作会再追加，总数超过 300 时丢掉最旧的。

## 概览数字

`sampleDashboard` 用日期生成稳定的访问、请求和失败数，不是网络请求。同一天、同一个区间，刷新页面数字不变。用户总数和启用人数来自当前演示库，所以新建或停用用户后，概览的「成员」会变，趋势曲线不会变。

## 在测试里使用

```ts
import { memoryStorage } from '@/core/storage'
import { createDemoApi } from '@/api/demo'

const clock = () => new Date('2026-12-11T08:00:00+08:00')
const demo = createDemoApi(memoryStorage(), clock)
```

每个测试自己的 `memoryStorage()`，不要共享，也不要碰 `localStorage`。固定的 `clock` 让创建时间和概览日期可预期。

`createDemoApi` 的默认存储参数是一块新的内存存储，但生产入口显式传入了 `browserStorage`。不要在页面里再 `createDemoApi()` 一次，否则会读到另一份空库。

## 和 HTTP 模式的差别

| | 演示 | HTTP |
| --- | --- | --- |
| 会话 | `localStorage` 里的用户 id | Cookie |
| 口令校验 | 与 `demoPassword` 比较 | 服务端 |
| 权限校验 | `demo.ts` 的 `authorize` | 服务端，前端判断只影响界面 |
| 恢复按钮 | 删除本地库 | 按钮仍在代码里，但 `resetDemoData` 返回假并提示 |
| 登录页账号卡片 | 显示 | 隐藏 |

两种模式的页面代码相同。如果某个页面开始出现 `if (demoMode)` 的业务分支，先考虑把差异放回 `api`，而不是放进页面。登录页和偏好页的两处分支只影响演示入口是否可见。
