<p align="center">
  <img src="images/logo-lockup.png" alt="QAdmin 后台管理" width="360">
</p>

# 开发文档

这套文档分成两层。上面一层讲产品：每个页面给谁用、屏幕上有什么、三个账号差在哪里。下面一层讲代码：目录、启动顺序、路由、权限和接口该怎么改。安装步骤和演示账号以 [项目说明](../README.md) 为准。

界面图和标志集中在 [界面](screenshots.md)。标志原件是 [images/logo.svg](images/logo.svg)。

## 先读哪几篇

如果要使用这套后台，按这个顺序：

1. [产品说明](product.md)。它按七个工作区写清页面、字段和角色边界。
2. [界面](screenshots.md)。对照截图看双轨导航、列表、深色和搜索。
3. [开始使用](getting-started.md)。安装、登录，以及怎样换成真实接口。

如果要改代码，接着读：

1. [目录](directory.md)。确认改动落在页面、模块表、权限还是接口。
2. [架构](architecture.md)。看守卫、动态路由和 `api` 怎么串起来。
3. [路由与菜单](routing.md)、[权限](permission.md)、[接口](api.md)。加页面或加权限码时这三篇要一起看。

## 全部文档

| 文档 | 内容 |
| --- | --- |
| [产品说明](product.md) | 七个工作区、每个页面的用途、字段和谁能改 |
| [界面](screenshots.md) | 登录、概览、列表、深色和功能搜索 |
| [开始使用](getting-started.md) | 环境、命令、第一次登录、切换真实接口 |
| [目录](directory.md) | 每个目录和关键文件负责什么 |
| [架构](architecture.md) | 启动顺序、一次点击如何到达页面和接口 |
| [开发流程](development.md) | 本地调试、新增能力时要改哪些地方 |
| [路由与菜单](routing.md) | 模块表、动态路由、页签、功能搜索 |
| [权限](permission.md) | 权限码、角色、按钮指令和 403 |
| [接口](api.md) | 路径、字段、状态码和 `/records` |
| [状态](state.md) | 会话、偏好、页签和待办分别存在哪里 |
| [主题与布局](theme.md) | 明暗、主色、双轨 / 侧栏 / 顶栏 |
| [页面](pages.md) | 页面骨架、表格、抽屉和空状态 |
| [演示数据](mock.md) | 本地数据库、恢复初始数据、与 HTTP 模式的差别 |
| [测试](testing.md) | 现有测试覆盖什么，怎样补一条 |
| [构建与部署](deploy.md) | 构建产物、静态回退、开发代理 |
| [代码约定](conventions.md) | 命名、类型、错误提示和提交前检查 |
| [常见问题](faq.md) | 登录、权限、白屏和数据残留 |

协作方式见 [贡献指南](../CONTRIBUTING.md)、[行为准则](../CODE_OF_CONDUCT.md) 和 [安全说明](../SECURITY.md)。
