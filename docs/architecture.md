# 架构

QAdmin 把「谁在登录」「能打开哪些页面」「页面如何取数」分成三条线。页面不关心数据来自浏览器还是 HTTP，只依赖 `src/api/index.ts` 导出的 `api`。

```text
浏览器
  │
  ├─ main.ts          安装 Pinia、路由、v-can，并创建偏好 store（立刻套用主题）
  ├─ App.vue          Naive UI 的配置、对话框、消息和加载条。语言随偏好在中文和英文之间切换
  ├─ RootView.vue     会话未恢复前显示开场；路由出口始终挂载，保证守卫会运行
  │
  ├─ router/index.ts  常驻路由只有登录页和后台壳。守卫里恢复会话并注册业务路由
  ├─ core/modules.ts  业务路由的唯一清单
  │
  ├─ stores/session   内存中的当前会话
  ├─ stores/preference 外观、导航和界面语言，写入 localStorage
  ├─ stores/tabs      打开过的页签，只活在内存里
  │
  └─ api/index.ts     demoMode ? createDemoApi() : createHttpApi()
        ├─ demo.ts    本地用户、角色、日志
        └─ http.ts    Cookie 会话的 JSON 接口
```

## 启动顺序

1. `index.html` 里的小脚本读取 `qadmin-vue.prefs`，在 Vue 启动前设置 `data-theme`、`--qa-primary` 和 `html lang`，避免整页先闪一下默认色或默认语言。
2. `main.ts` 安装插件。`usePreferenceStore()` 会立刻把偏好写回文档根节点，并开始监听系统明暗。
3. 根组件挂上 `router-view`。第一次导航进入守卫。
4. 守卫调用 `session.restore()`。演示模式从本地会话键读出用户；HTTP 模式请求 `GET /auth/session`。
5. 没有会话且目标不是登录页：跳到 `/login`，并带上 `redirect`。
6. 有会话且业务路由还没注册：`setupAccess` 把 `modules` 里的页面全部挂到名为 `root` 的布局路由下，最后挂上 404。然后用 `replace` 再导航一次。Vue Router 不会把守卫执行期间新增的路由用于当前这一次匹配，所以这次重进是必需的。
7. 目标是 `/` 时改去 `landingPath`。当前是 `/overview`，因为运营概览标记了 `pinned` 且没有权限要求。
8. 目标能在模块表里找到、但当前角色没有对应权限：进入 `/403`。
9. 导航确认后，`afterEach` 设置 `document.title`，并把页面放进页签。`hideInTab` 的页面（登录、403、404）不进页签。

`RootView` 在会话恢复完成前用开场层盖住内容，但 `router-view` 使用 `v-show` 而不是 `v-if`。如果一开始不渲染路由出口，首次导航不会开始，开场层会一直停着。

## 一次保存如何走完

以「新建用户」为例：

1. 页面用 `v-can="'users:write'"` 决定新建按钮是否出现，表格操作列再用 `hasPermission` 判断一次。
2. 抽屉提交调用 `api.saveUser`。
3. 演示模式在 `demo.ts` 里检查登录、`users:write`、字段、角色是否允许被当前账号分配，然后写入本地库并追加一条日志。
4. HTTP 模式把 JSON 发给 `POST /users`。失败时抛出 `ApiError`，页面用 `errorMessage` 显示 `message`。
5. 成功后页面重新 `listUsers`。这不会自动改变已经打开的其他浏览器标签里的会话；对方下次进入守卫并重新 `getSession` 时才会看到新的权限。

## 布局壳

`layouts/AdminLayout.vue` 是登录后的外框：

- `SideNav` 在双轨和侧栏模式下渲染菜单。窄屏下侧栏隐藏，改由抽屉打开同一套菜单。
- `TopBar` 放面包屑、顶栏模式的链接、搜索、语言、明暗切换和账号菜单。
- `TabBar` 在偏好允许时显示页签。
- `CommandPalette` 响应 `Ctrl/⌘ + K`。
- 内容区自己滚动，切换路由时回到顶部。
- 业务页面包在 `keep-alive` 里，`include` 是当前页签的路由名。右键「刷新」会短暂把该名字移出 `include`，从而卸掉缓存。

登录页不经过这层壳，它是 `/login` 的独立路由。

## 依赖方向

允许的方向是：页面 → `api`、`stores`、`core`、`components`。`core` 和 `api` 不导入 Vue 页面，这样权限和演示逻辑可以用 Node 环境的 Vitest 直接测。

`src/api/index.ts` 会读 `import.meta.env`，单元测试不要导入它。测试应调用 `createDemoApi(memoryStorage(), clock)`，避免碰到浏览器存储。
