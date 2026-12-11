# 状态

QAdmin 里的状态按「谁拥有它、刷新后还在不在」分开，不放进一个大 store。

## 会话 `useSessionStore`

文件：`src/stores/session.ts`。

| 字段 | 含义 |
| --- | --- |
| `current` | 当前 `Session`，未登录为 `null` |
| `ready` | 是否已经尝试过恢复。失败也算完成，避免守卫反复请求 |
| `lastError` | 恢复会话时的错误句子，登录页会显示 |
| `permissions` | `current.permissions`，没有会话时是空数组 |

会话对象只放在内存里。刷新之后要重新 `restore()`。

- 演示模式：真正记住「哪个用户」的是 `qadmin-vue.session`，值是用户 id。口令不入库。
- HTTP 模式：由服务端 Cookie 记住。前端刷新后调用 `GET /auth/session`。

`login` 成功后写入 `current`。`logout` 先请求接口（演示模式会记一条退出日志），再把 `current` 清空。路由模块的 `leaveWorkspace()` 接着卸掉动态路由和页签。顺序不要反：先清会话再请求退出，退出接口会变成 401。

## 偏好 `usePreferenceStore`

文件：`src/stores/preference.ts`。键名 `qadmin-vue.prefs`。

| 字段 | 取值 | 默认 |
| --- | --- | --- |
| `appearance` | `light`、`dark`、`system` | `system` |
| `primary` | `celadon`、`sea`、`copper`、`plum` | `celadon` |
| `nav` | `rail`、`classic`、`top` | `rail` |
| `collapsed` | 布尔 | `false` |
| `showTabs` | 布尔 | `true` |
| `compact` | 布尔 | `false` |
| `locale` | `zh-CN`、`en-US` | `zh-CN` |

任何字段变化都会整份写回 `localStorage`，并调用 `applyTheme`。`locale` 还会写到 `html` 的 `lang`。`isDark` 和 `hex` 是计算出来的，不单独存储。

`index.html` 在 Vue 启动前读同一份 JSON，使用 `appearance`、`primary` 和 `locale`。主题色的十六进制值必须和 `src/core/theme.ts` 的 `primaryPresets` 一致，否则会先闪脚本里的颜色，再变成 store 里的颜色。`locale` 只接受 `zh-CN` 和 `en-US`，别的值会当成 `zh-CN`。启动脚本据此设置 `html` 的 `lang`，避免第一屏语言和随后的界面不一致。

`locale` 决定登录页和外框的文案，也决定 Naive UI 的界面语言和日期语言。业务页面里写死的标题、字段和提示不跟着变。文案表在 `src/core/i18n.ts`。

偏好不随退出登录清除。换一个账号仍沿用这台浏览器的导航、颜色和语言。

## 页签 `useTabStore`

文件：`src/stores/tabs.ts`。不写入磁盘。

`items` 是 `{ name, path, title, affix }[]`。`cached` 是给 `keep-alive` 的组件名列表，刷新某个页签时会暂时去掉对应名字。

页签丢失是正常的：刷新浏览器、退出登录都会让它回到当前这一次导航。

## 待办

文件：`src/core/todos.ts`。键名 `qadmin-vue.todos.${userId}`。

只属于个人工作台，不进演示库，也不会通过 `api` 同步。换浏览器或清除站点数据后消失。损坏的 JSON 会当成空列表，避免工作台打不开。

## 演示库

键名和结构见 [演示数据](mock.md)。页面不要自己 `JSON.parse` 这个键。

## 读 store 的方式

在组件里 `const session = useSessionStore()`，然后用 `session.current`。不要解构 store，否则会失去响应性。需要把某个字段交给组合式函数以外的地方时，再用 Pinia 的 `storeToRefs`。当前代码没有解构。
