# 主题与布局

视觉变量在 `src/styles/base.css` 和 `src/styles/shell.css`。Naive UI 的主色、背景和文字通过 `src/core/theme.ts` 的 `themeOverrides` 注入 `n-config-provider`。

## 颜色

默认主色是青瓷 `#1F7A66`。另外三种：

| id | 名称 | 色值 |
| --- | --- | --- |
| `celadon` | 青瓷 | `#1F7A66` |
| `sea` | 海青 | `#0F6E8C` |
| `copper` | 赤铜 | `#C46A3A` |
| `plum` | 梅紫 | `#7A4E78` |

文档根节点上的 `--qa-primary` 和 `--qa-primary-soft` 给自绘的导航、趋势图和按钮悬停用。Naive 组件看的是 `themeOverrides` 里的 `primaryColor` 及其悬停、按下色。改一个主色时两处都会通过 `applyTheme` 和 `themeOverrides` 更新，但 `index.html` 的内联表要手改。

默认是浅色清新配置：内容区是薄雾绿，侧栏是白底，选中项用主色浅底。深色模式下内容区变为 `#0f1614`，卡片变为 `#17211e`，侧栏再沉一档。主色默认是清泉 `#12B5A0`。

![浅色运营概览](images/overview.png)

![深色运营概览](images/overview-dark.png)

字体：界面用 Instrument Sans，中文回退到苹方、冬青黑体、思源黑体和微软雅黑。登录页标题用思源宋体。字体从 `index.html` 加载；加载失败时使用本机字体，布局不应塌掉。

## 明暗

`appearance` 为 `system` 时监听 `prefers-color-scheme`。顶栏的日月按钮调用 `toggleTheme()`：当前看起来是深色就改成 `light`，否则改成 `dark`。它会离开「跟随系统」，变成明确的一种。要回到跟随系统，到「界面偏好」里再选一次。

`data-theme` 只取 `light` 或 `dark`，不会是 `system`。CSS 只写这两种。

## 三种导航

| `nav` | 名称 | 行为 |
| --- | --- | --- |
| `rail` | 双轨 | 左侧 84px 图标轨选择分组，右侧列出该组页面。收起后只留图标轨 |
| `classic` | 侧栏 | 一条 240px 的分组菜单。收起后约 76px，只留图标 |
| `top` | 顶栏 | 不显示左侧栏，链接出现在顶栏面包屑右侧 |

默认是双轨。分组顺序来自 `groupMeta`。壳层上的分组名和页面名来自 `src/core/i18n.ts`，中文与 `groupMeta`、模块 `title` 相同。

收起状态记在 `collapsed`。从双轨换到侧栏会沿用这个布尔值，所以换模式后可能仍然是收起的。顶栏模式忽略侧栏宽度。

窄屏（不超过 960px）一律不显示固定侧栏，改用抽屉。抽屉里强制使用展开的侧栏形态，避免在小屏幕上只剩一列图标。

## 语言

顶栏、登录页说明区、界面设置和界面偏好都可以在中文和英文之间切换。选择记在偏好的 `locale`，默认 `zh-CN`。英文覆盖登录页、导航、页签、搜索、锁屏、403、404 和界面偏好。列表、表单和页面说明仍是中文。

壳层上的菜单名来自 `src/core/i18n.ts`。中文必须和模块表的 `title`、`groupMeta` 一致，测试会核对。组件库自己的空状态、分页和对话框按钮，随 `App.vue` 里的 `zhCN` / `enUS` 一起换。

## 页签和表格密度

`showTabs` 关闭后，`TabBar` 不渲染。已经打开的页签数据还在 store 里，再打开开关会重新出现。

`compact` 为真时，用户、角色、日志三张表使用 Naive UI 的 `small` 尺寸，否则为 `medium`。

## 改主题时要动的文件

1. `src/core/theme.ts`：预设 id、色值、Naive 覆盖。
2. `src/styles/base.css`：`--qa-*` 变量。
3. `index.html` 内联脚本里的 `colors` 对象：只在首屏、Vue 尚未运行时使用。
4. `docs/theme.md` 的表格，如果预设名字或色值变了。

不要只改 CSS 里的默认 `--qa-primary`。偏好里一旦保存过主色，启动脚本和 store 会盖掉它。
