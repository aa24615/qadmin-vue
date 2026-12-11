# QAdmin 后台管理

QAdmin 是一套用 Vue 3、TypeScript、Vite、Pinia、Vue Router 和 Naive UI 搭建的中文后台管理前端。它负责登录会话、权限菜单、多套导航、页面页签和一组可直接演示的管理页面。业务页面和接口适配是分开的：默认数据留在当前浏览器里，接上真实服务后仍然走同一套页面。

仓库：<https://cnb.cool/zyan2026/qadmin-vue>

## 功能

- 登录、退出，以及刷新后恢复会话。未登录访问受保护地址时，登录成功会回到原地址。
- 模块表同时驱动路由、菜单、页签和功能搜索。没有权限的页面会进入 403。
- 运营概览、个人工作台、用户管理、角色权限、操作日志、界面偏好。
- 双轨、侧栏、顶栏三种导航，浅色、深色或跟随系统，四种主色，可关闭页签或使用紧凑表格。
- `Ctrl/⌘ + K` 搜索当前账号能打开的功能。
- 本地演示数据可随时恢复。设置 `VITE_API_BASE_URL` 后改为请求 HTTP 接口。

## 环境

- Node.js 20.19 或更高版本
- npm 10 或更高版本

## 快速开始

```bash
npm install
npm run dev
```

打开 <http://127.0.0.1:5173>。未配置接口地址时进入演示模式。

| 账号 | 密码 | 能做什么 |
| --- | --- | --- |
| `admin` | `qadmin123` | 全部页面，可以管理用户和角色 |
| `operator` | `qadmin123` | 查看用户和操作日志，不能修改 |
| `viewer` | `qadmin123` | 运营概览、个人工作台、界面偏好 |

演示环境里，所有启用账号都使用密码 `qadmin123`。新建并启用的账号也一样。停用后不能登录。这些数据只存在当前浏览器，清除站点数据或在「界面偏好」里恢复初始数据即可回到起点。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动开发服务 |
| `npm test` | 运行单元测试 |
| `npm run typecheck` | 做 TypeScript 检查 |
| `npm run build` | 先做类型检查，再构建到 `dist/` |
| `npm run preview` | 预览构建结果 |

## 文档

开源协作见 [CONTRIBUTING.md](CONTRIBUTING.md)、[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) 和 [SECURITY.md](SECURITY.md)。

开发文档从 [docs/README.md](docs/README.md) 进入，里面包括目录、架构、路由、权限、接口、状态、主题、页面写法、演示数据、测试、部署和常见问题。

## 许可

本项目以 [MIT 许可证](LICENSE) 发布。版本变化记在 [CHANGELOG.md](CHANGELOG.md)。
