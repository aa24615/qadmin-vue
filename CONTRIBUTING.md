# 参与贡献

感谢你愿意改进 QAdmin。这个文档说明怎样在本地开发、怎样写提交说明，以及怎样让改动和文档保持一致。

## 开始之前

1. 阅读 [行为准则](CODE_OF_CONDUCT.md)。
2. 使用 Node.js 20.19 或更高版本。
3. 在仓库根目录执行 `npm install`。
4. 用 `npm run dev` 确认登录页和 `admin / qadmin123` 可以进入运营概览。

安全问题不要开公开议题，请按 [SECURITY.md](SECURITY.md) 处理。

## 开发流程

1. 从默认分支拉出自己的分支。分支名用简短英文，例如 `fix-role-save` 或 `docs-api-errors`。
2. 改动尽量只做一件事。修缺陷时补上能复现该问题的测试；改交互时在开发文档里写明新的用法。
3. 提交前运行：

```bash
npm test
npm run typecheck
npm run build
```

4. 发起合并请求时写清楚：改了什么、为什么改、怎样验证。界面变化请说明影响的页面和角色（管理员、运营、访客）。

## 提交说明

使用中文，第一行说明结果，空一行后补充原因。第一行控制在 50 字以内。

```text
修复停用自己的账号时没有提示原因

服务端会拒绝这个操作。页面原先只显示通用失败，现在直接展示接口返回的说明。
```

第一行用「修复」「新增」「调整」「移除」开头，不要写「更新代码」「提交一下」。

## 文档要求

改了下面任意一项，就要同时改对应文档，并在 [CHANGELOG.md](CHANGELOG.md) 的未发布或当前版本下记一笔：

| 改动 | 要更新的文档 |
| --- | --- |
| 安装方式、命令、演示账号 | `README.md`、`docs/getting-started.md` |
| 目录或启动流程 | `docs/directory.md`、`docs/architecture.md` |
| 模块、路由、菜单 | `docs/routing.md` |
| 权限码 | `docs/permission.md`、`src/core/permission.ts` |
| 接口路径或字段 | `docs/api.md`、`src/api/types.ts` |
| 本地存储键 | `docs/state.md`、`docs/mock.md` |
| 主题或导航 | `docs/theme.md`，以及 `index.html` 里的防闪烁脚本 |
| 构建或部署 | `docs/deploy.md` |
| 登录后主界面、登录页或导航的明显变化 | `docs/images/` 中对应截图，见 [界面](docs/screenshots.md) |

文档使用简体中文，直接写当前行为。不要把未实现的能力写成已经可用。

## 代码约定

细则在 [docs/conventions.md](docs/conventions.md)。合并前至少确认：

- 新页面登记在 `src/core/modules.ts`，组件 `name` 与路由名一致。
- 按钮权限和接口权限使用同一组权限码。
- 不把演示密码、会话或业务数据写进仓库。
- 不提交 `node_modules/`、`dist/` 和 `.env`。

## 评审

评审关注三件事：行为是否和文档一致、没有权限的角色是否被挡住、失败时用户能否看懂提示。小的文案和样式问题可以直接改；涉及接口或权限的改动请先讨论清楚再扩大范围。
