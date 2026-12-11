# 接口

页面只调用 `src/api/index.ts` 的 `api`。它的类型是 `AdminApi`（`src/api/types.ts`）。演示模式和 HTTP 模式实现同一组方法。

## 模式如何选择

`VITE_API_BASE_URL` 去掉首尾空白后：

- 空或不存在：`demoMode === true`，使用 `createDemoApi(browserStorage)`。
- 非空：`createHttpApi(该地址)`。地址末尾的 `/` 会被去掉。

单元测试不要导入 `src/api/index.ts`。需要数据层时直接 `createDemoApi`。

## HTTP 规则

`src/api/http.ts`：

- 方法、路径和 JSON 字段见下表。成功时响应体就是那个 JSON，不再包 `code` 或 `data`。
- `DELETE` 和退出成功时返回 `204`，没有响应体。
- 失败使用 HTTP 状态码。响应体可以是 `{ "message": "给用户看的句子" }`。没有 `message` 时，前端按状态码使用内置句子。
- 请求带 `Accept: application/json`。有请求体时带 `Content-Type: application/json`。
- `credentials` 是 `include`，会话由服务端 Cookie 维持。前端不保存口令。
- `GET /auth/session` 在 401 时变成 `null`，不把用户看成网络故障。其他 401 会抛出 `ApiError`。
- 网络失败、或 JSON 解析失败，抛出 `ApiError`。状态码 `0` 表示没有拿到 HTTP 响应。

页面用 `errorMessage(error)` 显示错误。它只认 `ApiError`，其他异常显示「操作未完成，请稍后重试。」

## 端点

| 方法 | 路径 | 请求 | 成功响应 |
| --- | --- | --- | --- |
| `GET` | `/auth/session` | 无 | `Session`，未登录时 `null` 或 `401` |
| `POST` | `/auth/login` | `Credentials` | `Session` |
| `POST` | `/auth/logout` | 无 | `204` |
| `GET` | `/dashboard?range=7` | `range` 为 `7` 或 `30` | `DashboardData` |
| `GET` | `/users` | 无 | `UserDirectory` |
| `POST` | `/users` | `UserInput` | `User` |
| `PUT` | `/users/:id` | `UserInput` | `User` |
| `DELETE` | `/users/:id` | 无 | `204` |
| `GET` | `/roles` | 无 | `RoleRow[]` |
| `POST` | `/roles` | `RoleInput` | `Role` |
| `PUT` | `/roles/:id` | `RoleInput` | `Role` |
| `DELETE` | `/roles/:id` | 无 | `204` |
| `GET` | `/activity` | 无 | `Activity[]`，新的在前 |
| `GET` / `POST` | `/customers` | 列表无请求体；新建为 `CustomerInput` | `Customer[]` 或 `Customer` |
| `PUT` / `DELETE` | `/customers/:id` | 更新为 `CustomerInput` | `Customer` 或 `204` |
| `GET` / `POST` | `/tickets` | 新建为 `TicketInput` | `Ticket[]` 或 `Ticket` |
| `PUT` / `DELETE` | `/tickets/:id` | 更新为 `TicketInput` | `Ticket` 或 `204` |
| `GET` / `POST` | `/notices` | 新建为 `NoticeInput` | `Notice[]` 或 `Notice` |
| `PUT` / `DELETE` | `/notices/:id` | 更新为 `NoticeInput` | `Notice` 或 `204` |
| `GET` / `POST` | `/departments` | 新建为 `DepartmentInput` | `Department[]` 或 `Department` |
| `PUT` / `DELETE` | `/departments/:id` | 更新为 `DepartmentInput` | `Department` 或 `204` |
| `GET` / `POST` | `/dicts` | 新建为 `DictItemInput` | `DictItem[]` 或 `DictItem` |
| `PUT` / `DELETE` | `/dicts/:id` | 更新为 `DictItemInput` | `DictItem` 或 `204` |
| `GET` / `POST` | `/settings` | 新建为 `SettingInput` | `Setting[]` 或 `Setting` |
| `PUT` / `DELETE` | `/settings/:id` | 更新为 `SettingInput` | `Setting` 或 `204` |
| `GET` / `POST` | `/files` | 新建为 `FileRecordInput` | `FileRecord[]` 或 `FileRecord` |
| `PUT` / `DELETE` | `/files/:id` | 更新为 `FileRecordInput` | `FileRecord` 或 `204` |
| `GET` | `/inbox` | 无 | 当前用户的 `InboxMessage[]` |
| `POST` | `/inbox/:id/read` | 无 | `204` |
| `POST` | `/inbox/read-all` | 无 | `204` |
| `GET` / `POST` | `/records/:resource` | 新建为字段对象 | `RecordRow[]` 或 `RecordRow` |
| `PUT` / `DELETE` | `/records/:resource/:id` | 更新为字段对象 | `RecordRow` 或 `204` |

`:resource` 目前包括 `contacts`、`follows`、`contracts`、`products`、`orders`、`payments`、`articles`、`banners`、`positions`、`staff`、`jobs`。字段和选项以 `src/core/resources.ts` 为准。未知的 resource 返回 404。

列表筛选和分页目前发生在页面上，请求不带查询条件。数据量变大时，应把关键字、状态和分页加到查询字符串上，并同时改演示实现和页面，而不是只改其中一边。

## 类型

```ts
interface Credentials {
  username: string
  password: string
}

interface Session {
  user: User
  role: { id: string; name: string; assignable: boolean }
  permissions: Permission[]
}

interface UserInput {
  username: string
  name: string
  email: string
  roleId: string
  status: 'enabled' | 'disabled'
}

interface User extends UserInput {
  id: string
  createdAt: string   // ISO 8601
  locked: boolean
}

interface RoleInput {
  name: string
  description: string
  permissions: Permission[]
}

interface Role extends RoleInput {
  id: string
  locked: boolean
}

interface RoleRow extends Role {
  memberCount: number
  manageable: boolean
}

interface UserDirectory {
  items: User[]
  roleOptions: { id: string; name: string; assignable: boolean }[]
}

interface DashboardData {
  range: 7 | 30
  trend: { date: string; visits: number; requests: number; failed: number }[]
  sources: { name: string; visits: number }[]
  previousVisits: number
  totalUsers: number
  enabledUsers: number
}

interface Activity {
  id: string
  at: string
  actor: string
  area: 'session' | 'users' | 'roles'
  detail: string
  result: 'success' | 'failure'
}
```

`date` 使用 `YYYY-MM-DD`。`createdAt` 和 `at` 使用 ISO 字符串。

## 演示实现的校验

真实服务若希望和演示模式表现一致，请实现同样的拒绝原因。状态码是约定的一部分。

| 状态 | 何时 |
| --- | --- |
| 401 | 未登录、口令错误、账号不存在或已停用 |
| 403 | 没有权限码；试图修改锁定的管理员或角色；停用自己或改自己的角色；删除自己；授予自己没有的权限 |
| 404 | 用户或角色 id 不存在 |
| 409 | 账号重名；角色名称重名（忽略大小写）；删除仍有成员的角色 |
| 422 | 字段不合法，或 `roleId` 不存在 |

字段规则：

- 账号：去掉首尾空白后转成小写，匹配 `^[a-z0-9][a-z0-9_.-]{2,31}$`。
- 姓名：1–32 个字符。
- 邮箱：含 `@` 和点，最长 100。
- 角色名：1–24 个字符。说明最长 160。
- 状态只能是 `enabled` 或 `disabled`。

登录失败也会写一条 `result: 'failure'` 的会话日志，然后再返回 401。

操作日志最多保留 300 条。更旧的记录在演示模式里被丢掉。

## 开发代理

`vite.config.ts` 把浏览器里的 `/api` 转到 `http://127.0.0.1:3000`。因此本地可以这样配：

```bash
VITE_API_BASE_URL=/api
```

服务端路由应挂在 `/api/auth/session` 这一层，或由网关把 `/api` 前缀去掉后再匹配 `/auth/session`。两边选一种并写进部署说明，不要让前端和网关各去掉一次前缀。当前前端不会自己去掉 `/api`，它会请求 `${VITE_API_BASE_URL}/auth/session`。

生产环境通常不走 Vite 代理。把 `VITE_API_BASE_URL` 配成同源路径或完整源站，并让网关转发。构建时这个变量会被写进前端包，改它之后需要重新 `npm run build`。
