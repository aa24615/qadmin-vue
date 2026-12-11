# 开发流程

## 日常循环

```bash
npm run dev
```

改页面时看浏览器。改 `src/core` 或 `src/api` 时先跑相关测试：

```bash
npm test
```

准备提交时跑完整检查：

```bash
npm test
npm run typecheck
npm run build
```

热更新后如果路由表看起来是旧的，刷新一次。动态路由注册在守卫里，只有整页加载或重新登录会走一遍 `setupAccess`。

## 加一个只读页面

1. 在 `src/pages/` 下新建单文件组件，`defineOptions({ name: 'reports' })`。`name` 必须和模块表里的 `name` 一致，页签刷新和 `keep-alive` 都靠它。
2. 在 `src/core/modules.ts` 的 `modules` 数组增加一项：`path`、`name`、`title`、`description`、`group`、`icon`、`component`。
3. 在 `src/core/i18n.ts` 的 `nav.modules` 用同一个 `name` 写中文和英文。中文与 `title` 相同，英文给导航、页签和搜索显示。漏写时 `src/core/i18n.test.ts` 会失败。
4. 图标名必须是 `src/core/icons.ts` 的 `IconName`。没有合适图标时先在那里增加一个，再在模块表里使用。
5. 不写 `permission` 时，所有已登录用户都能看到。
6. 用运营账号和访客账号各打开一次，确认菜单、搜索和直接输入地址的结果一致。中英文都看一眼壳层标题。

完整字段说明见 [路由与菜单](routing.md)。

## 加一个需要授权的操作

1. 在 `src/core/permission.ts` 增加权限码，并放进 `permissionGroups`。有「管理」和「查看」时，把 `write` 配上，`normalizePermissions` 会在保存角色时自动补上 `read`。
2. 模块表的页面使用读权限，例如 `reports:read`。按钮使用写权限。
3. 演示实现里的对应函数调用 `authorize(data, permissions.reportsWrite)`。只改界面、不改 `demo.ts`，访客仍可能通过控制台调用到本地数据函数；真实服务更必须自己校验。
4. 更新 [权限](permission.md)，并给管理员角色的种子数据带上新权限。`allPermissions` 来自 `permissions` 对象，管理员种子使用它，因此新码会自动属于管理员。运营和访客的种子数组需要你明确决定是否加入。
5. 为拒绝路径加一个单元测试：用访客或运营登录后调用该接口，期望 `ApiError.status === 403`。

## 改接口

`AdminApi` 是页面和数据层之间的合同，定义在 `src/api/types.ts`。

- 改字段时同时改演示实现和 HTTP 实现，否则切换 `VITE_API_BASE_URL` 后页面会在某一侧失败。
- HTTP 实现假定成功响应就是 JSON 本体，不是再包一层 `code/data`。失败响应使用 HTTP 状态码，正文可以是 `{ "message": "原因" }`。
- 无内容的成功（删除、退出）使用 `204`。

细节见 [接口](api.md)。

## 调试建议

- 看当前角色：右上角名字下面就是角色名。权限数组在会话 store 的 `permissions`。
- 看演示库：浏览器开发者工具 → Application → Local Storage，键名 `qadmin-vue.demo`。
- 看会话：键名 `qadmin-vue.session`，值是用户 id，不是口令。
- 页面报「登录已失效」时，多半是演示库被清掉或用户被停用。重新登录即可。
- 不要在页面里 `console.log` 整份用户列表后留在提交里。

## 和文档一起改

行为变了而文档没变，下一次接手的人会按旧文档实现。对应关系写在 [贡献指南](../CONTRIBUTING.md) 的表格里。
