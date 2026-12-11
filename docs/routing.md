# 路由与菜单

业务页面不散落在路由文件里手写。清单只有 `src/core/modules.ts` 的 `modules`。

## 模块字段

```ts
{
  path: '/system/users',
  name: 'users',
  title: '用户管理',
  description: '管理登录账号、角色和启用状态。',
  group: 'system',
  icon: 'users',
  permission: 'users:read',
  pinned: false,
  component: () => import('@/pages/system/UsersPage.vue'),
}
```

| 字段 | 含义 |
| --- | --- |
| `path` | 浏览器路径，以 `/` 开头，全局唯一 |
| `name` | 路由名，同时是页面组件的 `name`。页签缓存靠这个字符串 |
| `title` | 页面里的中文标题。壳层菜单、面包屑、页签和文档标题另从 `src/core/i18n.ts` 读取，中文必须和这里相同 |
| `description` | 功能搜索和部分页面副标题会用到 |
| `group` | `workspace`（工作空间）、`system`（系统）或 `account`（个人） |
| `icon` | `IconName` |
| `permission` | 可选。不写表示登录即可访问 |
| `pinned` | 可选。作为登录后的默认页，并且页签不可关闭。目前只有运营概览 |
| `component` | 返回页面组件的动态导入 |

`groupedModules` 按 `workspace`、`system`、`account` 的固定顺序分组。某一组没有可见项时，这一组不会出现。

## 常驻路由

`src/router/index.ts` 只声明：

| 路径 | 名称 | 说明 |
| --- | --- | --- |
| `/login` | `login` | 不使用后台壳 |
| `/` | `root` | `AdminLayout`，业务页面都是它的子路由 |
| `/403` | `forbidden` | 布局内的无权限页，不进页签 |

`setupAccess` 在每次注册前会先卸掉上一次加上的路由，然后：

1. 按模块表顺序 `addRoute('root', …)`。
2. 最后注册 `not-found`，路径是 `/:pathMatch(.*)*`。

404 必须最后注册，否则它会盖住具体页面。

## 守卫在决定什么

`beforeEach` 的顺序是固定的：

1. 恢复会话。失败时 `lastError` 会显示在登录页，会话视为未登录。
2. 已经登录还打开 `/login`：去 `landingPath`。
3. 未登录：去 `/login?redirect=原来的完整路径`。访问 `/` 时不附加 redirect。
4. 业务路由尚未注册：注册后用相同的 path、query、hash 再导航一次。`/` 会在这一步换成落地页。
5. 模块表里有这个路径，但 `hasPermission` 不通过：替换为 `/403`。
6. 模块表里没有，也不是 403：落到 404。

直接输入没有权限的地址会看到 403，而不是一片空白。菜单和 `Ctrl/⌘ + K` 只列出 `visibleModules` 的结果，所以正常点击不会走到 403。

## 页签

`afterEach` 在导航成功后调用 `useTabStore().open`。以下情况不打开页签：

- 导航失败
- `meta.hideInTab`
- 路由名是 `login` 或 `root`
- 匹配结果里没有 `root`（登录页）

页签存在内存里，刷新浏览器后只保留你刚打开的这一页，以及 `pinned` 页面再次进入时重新生成的固定页签。退出登录会 `reset`。

右键页签：

| 操作 | 行为 |
| --- | --- |
| 刷新 | 把组件名暂时移出 `keep-alive` 的 `include`，页面会按首次进入再执行 `onMounted` |
| 关闭 | 固定页签不可关闭。关掉当前页时，打开右侧邻居，没有则打开左侧 |
| 关闭其他 | 保留固定页签和当前页 |
| 关闭全部 | 只留固定页签，并跳过去 |

关闭页签不会删除服务器数据，也不会清掉该页的筛选。筛选是页面里的局部状态；页面被缓存时筛选项还在，刷新页签后会重新请求并回到初始筛选。

## 功能搜索

`CommandPalette` 对当前可见模块的中文标题、英文标题、说明和路径做不区分大小写的包含匹配。界面语言只改变显示出来的标题。方向键移动，回车进入，Esc 或点击遮罩关闭。搜索不到没有权限的页面，这是故意的。

![功能搜索打开后的样子](images/search.png)

## 窄屏

宽度小于 960px 时，左侧导航隐藏，顶栏出现菜单按钮，用抽屉打开「侧栏」形态的完整菜单。顶栏里的搜索框隐藏，仍可用快捷键打开功能搜索。

## 新增页面检查清单

- [ ] 页面文件默认导出一个组件，并且 `defineOptions` 的名字等于 `name`
- [ ] `path` 没有和现有项重复，也没有被别的路径当成前缀来依赖（匹配使用完整路径相等）
- [ ] 需要授权时填写了 `permission`，并且演示接口和按钮使用同一套码
- [ ] 三种导航下都能看见；访客账号看不见不该看见的项
- [ ] `src/core/i18n.ts` 的 `nav.modules` 有同名的中文和英文。中文与 `title` 相同
- [ ] 直接访问该路径、从搜索进入、从菜单进入，同一种语言下的壳层标题一致
