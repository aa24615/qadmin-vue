<p align="center">
  <img src="images/logo-lockup.png" alt="QAdmin 后台管理" width="280">
</p>

# 开始使用

## 环境

| 工具 | 要求 |
| --- | --- |
| Node.js | 20.19 或更高。仓库的 `package.json` 用 `engines.node` 写了同一约束 |
| npm | 10 或更高。锁文件是 `package-lock.json` |
| 浏览器 | 最近两个版本的 Chrome、Edge、Firefox 或 Safari |

不需要数据库，也不需要先启动后端。

## 安装和启动

在仓库根目录：

```bash
npm install
npm run dev
```

开发服务监听 `127.0.0.1:5173`。终端里的本地地址就是入口。修改 `src` 下的文件后，Vite 会热更新；改了 `.env` 或 `vite.config.ts` 需要重新执行 `npm run dev`。

## 第一次登录

未设置 `VITE_API_BASE_URL` 时是演示模式。登录页列出三个账号，点一下会填入账号和密码：

![登录页上的三个演示账号](images/login.png)

| 账号 | 姓名 | 密码 | 页面 |
| --- | --- | --- | --- |
| `admin` | 沈知衡 | `qadmin123` | 全部，含用户和角色的新建、编辑、删除 |
| `operator` | 周予安 | `qadmin123` | 可跟进客户并处理工单；产品、订单、文章等只读 |
| `viewer` | 陈见山 | `qadmin123` | 运营概览、个人工作台、界面偏好 |

登录页说明区右上角可以切换中文和英文，进入之后顶栏也有同一组开关。默认是中文。这个选择写在浏览器里，退出登录不会清掉。英文会改登录页、导航、页签、搜索和锁屏；业务页面仍显示中文。

登录成功后默认进入 `/overview`。如果地址栏带有 `redirect`，并且该地址以单个 `/` 开头，会回到那个地址。`//` 开头的地址会被忽略，避免跳到站外。

退出在右上角账号菜单里。退出后动态路由和页签会被清掉。

## 命令

| 命令 | 做什么 |
| --- | --- |
| `npm run dev` | 开发服务，端口 5173 |
| `npm test` | Vitest，跑 `src/**/*.test.ts` |
| `npm run typecheck` | `vue-tsc --noEmit` |
| `npm run build` | 类型检查通过后输出 `dist/` |
| `npm run preview` | 用本地静态服务查看 `dist/` |

`npm run build` 失败时先看类型错误，不要只看打包日志。类型检查和打包是连在一起的。

## 切换到真实接口

复制环境示例：

```bash
cp .env.example .env.local
```

在 `.env.local` 中写入：

```bash
VITE_API_BASE_URL=/api
```

重新启动开发服务。这时：

- 登录页不再显示演示账号。
- 请求发往该前缀，并携带 Cookie（`credentials: 'include'`）。
- 开发服务器把 `/api` 代理到 `http://127.0.0.1:3000`。代理目标在 `vite.config.ts` 的 `server.proxy`。
- 「界面偏好」里的「恢复初始数据」不再清除业务数据。

接口形状见 [接口](api.md)。服务没起来时，页面会提示无法连接。

## 恢复演示数据

用管理员登录，打开「界面偏好」，选择「恢复初始数据」。这会删掉本地演示库并整页刷新。界面偏好（明暗、导航、主色）会保留。真实接口模式下不要指望这个按钮去重置服务器数据。
