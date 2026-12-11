# 页面

页面是 `src/pages/` 下的单文件组件。它们被模块表动态导入，并且包在后台壳的 `keep-alive` 中。

## 骨架

```vue
<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'

defineOptions({ name: 'reports' })
</script>

<template>
  <section class="qa-page">
    <PageHeader title="报表" description="一句话说明这个页面帮人完成什么。" />
  </section>
</template>
```

`qa-page`、`qa-card`、`qa-card-pad`、`qa-filters`、`qa-page-head` 定义在 `src/styles/base.css`。卡片负责表面和圆角，页面自己不再画一套边框。

标题用页面里的文案，并和模块表的 `title` 保持一致。面包屑读的是模块表，两边写成不同的句子时，用户会看到两个名字。

## 现有页面

| 路径 | 组件 | 数据 |
| --- | --- | --- |
| `/overview` | `pages/overview/OverviewPage.vue` | `getDashboard`；有 `audit:read` 时再取 5 条日志 |
| `/workspace` | `pages/workspace/WorkspacePage.vue` | 本地待办，入口来自可见模块 |
| `/system/users` | `pages/system/UsersPage.vue` | `listUsers` / `saveUser` / `deleteUser` |
| `/system/roles` | `pages/system/RolesPage.vue` | `listRoles` / `saveRole` / `deleteRole` |
| `/system/audit` | `pages/system/AuditPage.vue` | `listActivity`，CSV 在浏览器里生成 |
| `/inbox` | `pages/inbox/InboxPage.vue` | `listInbox`，标记已读 |
| `/crm/customers` | `pages/crm/CustomersPage.vue` | 客户增删改 |
| `/service/tickets` | `pages/service/TicketsPage.vue` | 工单增删改 |
| `/content/notices` | `pages/content/NoticesPage.vue` | 公告增删改 |
| `/files` | `pages/files/FilesPage.vue` | 只登记文件信息 |
| `/org/departments` | `pages/org/DepartmentsPage.vue` | 部门增删改 |
| `/system/dicts` | `pages/system/DictsPage.vue` | 字典项增删改 |
| `/system/settings` | `pages/system/SettingsPage.vue` | 参数增删改 |
| `/crm/contacts` 等 | `pages/common/RecordsPage.vue` | 联系人、跟进、合同、产品、订单、收款、文章、轮播、岗位、员工、定时任务。字段定义在 `src/core/resources.ts`，接口是 `/records/:resource` |
| `/system/menus` | `pages/system/MenusPage.vue` | 只读，列出模块表 |
| `/system/login-logs` | `pages/system/LoginLogsPage.vue` | 操作日志中的会话记录 |
| `/account/preferences` | `pages/account/PreferencesPage.vue` | 只读写偏好 store |
| `/403`、404 | `pages/exception/` | 无接口 |

运营概览的「请求」和「失败」来自趋势点的合计。「较前一周期」用当前窗口的访问量对比 `previousVisits`。来源是演示数据里按比例拆开的四段，不是独立采集的统计。接上真实接口后，这些数字完全由 `DashboardData` 决定，页面不再造随机数。

## 列表页

用户、角色、日志使用 `n-data-table`。

- 筛选是页面上的 `ref`，用计算属性过滤已经取回的数组。
- 分页用表格自带的 `pagination.pageSize`，没有单独的分页请求。
- `:row-key` 使用稳定的 `id`。
- 窄表加 `scroll-x`，避免操作列把姓名挤没。
- `loading` 只盖住表格。页头的新建按钮在加载时仍可点；保存过程用抽屉按钮的 `loading`。

删除使用 `useDialog().warning`，确认后才调用接口。失败时用 `useMessage().error(errorMessage(reason))`，不要吞掉 `ApiError`。

表单校验失败时 Naive UI 会标红字段。`save` 在 `validate()` 拒绝时直接 `return`，不再弹一条「操作未完成」。接口失败才弹消息。

## 抽屉

新建和编辑共用一个抽屉。打开前把表单重置干净：新建不要留下一次编辑的账号。编辑锁定数据时，演示接口仍会拒绝；界面上内置管理员的编辑按钮是禁用的。

角色抽屉的复选框不要自己维护第二份权限数组之外的状态。以 `form.permissions` 为准，勾选管理时把对应的查看码放进这个数组。

## 空状态和错误

- 工作台没有待办时说明「只保存在当前浏览器」。
- 搜索没有结果时，表格展示空数据即可，不必再做一层插画。
- 整页请求失败时留下句子，不要把页面替换成一片空白。运营概览把错误写在内容区上方。

## 可访问性

图标按钮要有 `aria-label`，例如「打开菜单」「切换明暗」「收起菜单」。功能搜索的面板是 `role="dialog"`。不要只靠颜色区分日志成败，文字写「成功」或「失败」。

## 不在页面里做的事

- 不在页面里注册路由。
- 不在页面里解析演示库 JSON。
- 不把 `useDialog`、`useMessage` 挪到 `App.vue` 外面。它们必须位于对应的 Provider 之下，现有页面都满足这一点。
