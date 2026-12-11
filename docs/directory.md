# 目录

```text
qadmin-vue/
├── docs/                 开发文档
├── public/favicon.svg    站点图标
├── src/
│   ├── api/              接口类型、演示实现、HTTP 实现
│   ├── components/       与业务无关的小组件
│   ├── core/             权限码、模块表、主题、语言、格式化
│   ├── directives/       v-can
│   ├── layouts/          登录后的框架壳
│   ├── pages/            路由页面
│   ├── router/           路由表、守卫、动态注册
│   ├── stores/           Pinia：会话、偏好、页签
│   ├── styles/           全局样式
│   ├── App.vue           Naive UI 提供者
│   ├── RootView.vue      加载条和根路由出口
│   └── main.ts           创建应用
├── index.html            入口，含主题防闪烁脚本
├── package.json
├── vite.config.ts
└── vitest.config.ts
```

## 应该改哪里

| 想做的事 | 先看 |
| --- | --- |
| 加一个页面 | `src/core/modules.ts`，再在 `src/pages/` 建页面。步骤见 [路由与菜单](routing.md) |
| 加一个权限码 | `src/core/permission.ts`，并让演示数据和真实接口一起返回它。见 [权限](permission.md) |
| 改接口字段 | `src/api/types.ts`，然后同时改 `src/api/demo.ts` 和 `src/api/http.ts` |
| 改颜色、导航、页签默认值 | `src/stores/preference.ts` 和 `src/core/theme.ts`。主色还要同步 `index.html` |
| 改壳层或登录页的中英文 | `src/core/i18n.ts`。中文菜单名要和模块 `title` 一致 |
| 改登录后的外框 | `src/layouts/` |
| 改表格里的日期、数字、CSV | `src/core/format.ts`、`src/core/csv.ts` |

## 不要放错的东西

- 页面不要直接读写 `localStorage` 里的演示库。演示库只由 `src/api/demo.ts` 读写。待办例外，它属于个人工作台，键名集中在 `src/core/todos.ts`。
- 不要在 `src/pages` 里新写一套权限判断。页面用 `hasPermission` 或 `v-can`，数据层用 `authorize`。
- 组件库的全局提供者只放在 `src/App.vue`。业务页面从 `naive-ui` 按需引入自己用到的组件。

## 路径别名

`@` 指向 `src/`。`tsconfig.json`、`vite.config.ts` 和 `vitest.config.ts` 里都配置了这个别名，三处要一起改。
