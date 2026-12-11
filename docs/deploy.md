# 构建与部署

## 构建

```bash
npm run build
```

成功后静态文件在 `dist/`。入口是 `dist/index.html`，脚本和样式带内容哈希。用下面的命令在本地看构建结果：

```bash
npm run preview
```

预览服务只验证产物能打开，不附带 `/api` 代理。要连真实接口，构建前设置 `VITE_API_BASE_URL`。

## 环境变量

Vite 只把 `VITE_` 开头的变量编进前端。本仓库使用：

| 变量 | 空值 | 非空 |
| --- | --- | --- |
| `VITE_API_BASE_URL` | 演示模式 | HTTP 基地址，例如 `/api` 或 `https://api.example.com` |

变量在 `npm run build` 时写入包内。同一份 `dist` 不能在运行时再改这个地址。不同环境请分别构建，或在部署系统里于构建阶段注入。

不要把 `.env.local` 提交进仓库。`.gitignore` 忽略 `.env` 和 `.env.*`，但保留 `.env.example`。

## 静态服务器

前端使用 HTML5 history。除了真实的接口路径，其余路径都应回退到 `index.html`，否则刷新 `/system/users` 会得到服务器的 404。

示例（需要按实际网关改写）：

- `/api/` 转发到后端，不要回退到 `index.html`。
- 其他路径回退到 `index.html`。
- 带哈希的 `/assets/*` 使用长期缓存。
- `index.html` 不要长期缓存，否则用户会一直拿到旧的入口。

## 开发代理

只对 `npm run dev` 生效：

```ts
proxy: {
  '/api': {
    target: 'http://127.0.0.1:3000',
    changeOrigin: true,
  },
}
```

浏览器请求 `http://127.0.0.1:5173/api/auth/session` 时，Vite 转发到 `http://127.0.0.1:3000/api/auth/session`。后端如果监听的路由没有 `/api` 前缀，需要在代理上自行改写，并在团队里记下来。前端代码不会删掉这个前缀。

## 版本号

`package.json` 的 `version` 通过 Vite `define` 变成 `__APP_VERSION__`，显示在登录页和界面偏好底部。用 `npm run dev` 或 `npm run build` 时，npm 会提供 `npm_package_version`。直接调用 `vite` 而没有这个环境变量时，回退为 `0.1.0`。

发布时修改 `package.json` 的版本，并在 [CHANGELOG.md](../CHANGELOG.md) 写上这一版的变化。

## GitHub Pages 演示站

推送到 GitHub 仓库的 `main` 后，工作流 [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) 会自动构建并发布到 GitHub Pages。当前演示站地址是：

<https://aa24615.github.io/qadmin-vue/>

换到别的 GitHub 账号或仓库名时，地址是 `https://<用户名>.github.io/<仓库名>/`。构建时会把 `VITE_BASE` 设成 `/<仓库名>/`，路由使用这个前缀。工作流还会把 `index.html` 复制成 `404.html`，这样在 GitHub Pages 上刷新 `/system/users` 一类子路径时，仍能回到前端。

仓库的 Pages 来源需要是 GitHub Actions。部署完成后，Actions 里的「发布演示站」会给出页面地址。

本地开发不要设置 `VITE_BASE`，仍然从网站根路径打开。

## 自动发版

给提交打上 `v` 开头的标签并推送后，[`.github/workflows/release.yml`](../.github/workflows/release.yml) 会创建 GitHub Release，并生成更新说明。

```bash
git tag v0.1.0
git push github v0.1.0
```

演示站跟踪 `main`，不跟踪版本标签。标签只负责发版记录。

## 构建产物不要提交

`dist/` 已在 `.gitignore`。部署系统应在干净依赖上执行 `npm ci`（有锁文件时）和 `npm run build`。
