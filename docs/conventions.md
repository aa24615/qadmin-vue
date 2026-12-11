# 代码约定

## 语言

文档、提交说明和业务页面使用简体中文。登录页和外框的文案在 `src/core/i18n.ts`，默认中文，可以切到英文。接口返回的错误句子仍是中文；登录页和锁屏只翻译其中几句固定提示。代码标识符使用英文。注释只在下一次阅读者无法从代码看出意图时再写，不重复代码本身在做什么。

## 文件

- Vue 组件使用 PascalCase 文件名：`UsersPage.vue`、`AdminLayout.vue`。
- 页面放在 `src/pages/<区域>/`，一个路由一个文件。
- 组合逻辑如果只有一个页面使用，就留在该文件。两个以上页面使用，再抽到 `src/core` 或 `src/components`。
- 单文件组件使用 `<script setup lang="ts">`。需要被 `keep-alive` 认出的页面写 `defineOptions({ name })`。

## 类型

`tsconfig.json` 打开了 `strict`，以及未使用局部变量和参数的检查。

- 对外的数据结构放在 `src/api/types.ts` 或 `src/core/permission.ts`，不要在页面里再声明一份 `User`。
- 权限码使用 `Permission` 类型，避免随意字符串扩散到接口层。
- 捕获异常后用 `errorMessage`，不要把 `unknown` 直接显示出来。
- 测试文件可以导入 `vitest`，不要依赖全局的 `describe`。

## 接口和错误

- 页面不拼接 URL。URL 只出现在 `src/api/http.ts`。
- 演示规则只出现在 `src/api/demo.ts`。
- 用户能采取行动的失败，要有明确句子：不能删除谁、哪个字段不合法、是否没有权限。
- 校验错误交给表单组件显示；接口错误用消息条。

## 样式

- 能用 `qa-page`、`qa-card`、`qa-filters` 解决的，不再写新的全局类。
- 新的全局类以 `qa-` 开头，避免和 Naive UI 的 `n-` 冲突。
- 颜色优先用变量：`var(--qa-text)`、`var(--qa-muted)`、`var(--qa-primary)`。不要在业务页面里写死一套新的品牌色。
- 侧栏是深色表面，链接用 `qa-nav-link`。把这段样式复制到内容区时先确认对比度，内容区是浅色（或深色模式下的纸色），不能沿用侧栏的浅字。

## Vue

- 不要解构 Pinia store。
- `useDialog` 和 `useMessage` 只在后台壳之内的页面调用。登录页如果需要消息，要确认它仍在 `App.vue` 的 Provider 里面。现在登录页用段落显示错误，没有使用 `useMessage`。
- 列表的 `key` 用 id，不用数组下标。
- 动态路由的组件使用 `() => import(...)`，不要在 `modules.ts` 顶部静态导入所有页面。

## 依赖

新增依赖前说明它解决的问题，以及能不能用现有的 Vue、Naive UI 或几十行代码完成。图表目前是自绘的 `TrendChart`，不要为了一条趋势线引入整套图表库，除非后续需求明显超出它。

锁文件 `package-lock.json` 要和 `package.json` 一起提交。

## 提交前

```bash
npm test
npm run typecheck
npm run build
```

并搜索自己是否留下了调试输出、真实口令或只在本机成立的绝对路径。
