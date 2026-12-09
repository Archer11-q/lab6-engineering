# lab6-engineering —— 实验六 工程化体验（性能 / 查错 / 安全 / 鉴权 / 数据流）

在指导书给的查错工程上把四个故障改掉，补齐鉴权三层、Pinia 与 Query 的分工、安全三洞，并把教学的性能对比页并入同一个站点。一个容器同时给页面与 mock 接口，线上也能演示 401。

## 怎么跑

```bash
pnpm install

# 本地开发（两个终端）
pnpm api            # 终端一：零依赖 mock 接口，端口 8787
pnpm dev            # 终端二：页面，端口 5173（vite 已把 /api 代理到 8787）

# 生产：一次构建 + 一个进程同时给页面与接口
pnpm build
pnpm start          # 默认 3000，可用 PORT 覆盖
```

打开后走 `/user/42`：未登录会被守卫拦到 `/login?redirect=/user/42`；点顶栏「登录」写入 `demo-token-abc` 后回到主页。顶栏两个开关用来复现故障一（不判空白屏）与故障三（关掉虚拟滚动渲染 5000 行）。

## 目录

```
src/
├─ api/request.ts       统一请求；authHeaders 修 401；askBackend 演示密钥不出服务端
├─ stores/ui.ts         Pinia：两个演示开关 + 全局错误条（只放界面态）
├─ router/index.ts      meta.requiresAuth + beforeEach 改道 /login 并带 redirect
├─ views/UserProfile.vue 故障一（可选链+兜底+loading 分支）、按钮级鉴权 v-if canEdit
├─ views/FansList.vue    故障三：TanStack Query 取数 + 虚拟滚动，页面直接显示挂了几个行节点
├─ views/Safety.vue      任务三安全三洞：v-html / 插值 / DOMPurify 三种输出 + 探针
├─ views/Login.vue       守卫拦下来之后落地的页面
├─ main.ts               故障四：errorHandler 写进全局状态，顶栏红条可见
├─ slow/ fast/           任务一性能对比的两个入口（slow.html / fast.html）
server/
├─ api.mjs              mock 接口实现，开发与部署共用
├─ server.mjs           开发用（8787）
└─ prod-server.mjs      部署用：静态文件 + /api + SPA history 回退，带目录穿越防护
```

## 四个故障的改法

| 故障 | 现象 | 改的位置 |
|---|---|---|
| 一 白屏 | 渲染时读 `user.name`，`user` 还是 null，Vue 放弃整块子树 | `UserProfile.vue` 用 `user?.name ?? '（还没有数据）'`，另加 loading 分支 |
| 二 401 | 无条件拼 `Bearer ${token}`，null 也照拼 | `request.ts` 的 `authHeaders()`：没 token 不带该头；401 清 token 并提示登录失效 |
| 三 长列表 | 一次画 5000 个 DOM | `FansList.vue` 保留开关对照，页面显示真实行节点数（开 16 / 关 5000） |
| 四 错误被吞 | `errorHandler` 只 `console.error` | `main.ts` 把错误写进 `useUiStore().globalError`，`App.vue` 顶栏红条可见可关 |

## 部署

线上跑在腾讯云 EdgeOne Makers：静态页 + Node Cloud Functions（`cloud-functions/api/**`，文件即路由）顶替本地那个 mock 服务，`edgeone.json` 的 `rewrites` 只把 `/user/**` 回退到 `index.html`，所以 `/slow.html`、`/fast.html` 仍是真实文件、测分不会被回退污染。

仓库里同时保留了 `server/prod-server.mjs` + `Dockerfile` 的容器方案（一个进程给页面与 `/api`），那是走 CloudBase 云托管的形态；本次云托管因环境额度耗尽被隔离，实际部署用的是 Makers 这条，两套都在仓里可对照。

## 线上地址

| 页面 | 地址 |
|---|---|
| 查错主应用（会先被守卫拦到登录页） | https://lab6-engineering-boawsft4.edgeone.run/login?redirect=/user/42&eo_token=fe761fcce947ef2a029e8a27216fae20&eo_time=1796816422 |
| 性能问题版 | https://lab6-engineering-boawsft4.edgeone.run/slow.html?eo_token=fe761fcce947ef2a029e8a27216fae20&eo_time=1796816422 |
| 性能优化版 | https://lab6-engineering-boawsft4.edgeone.run/fast.html?eo_token=fe761fcce947ef2a029e8a27216fae20&eo_time=1796816422 |

Makers 的默认域名带访问令牌，地址要整串打开；进入后令牌会换成 3 小时会话。
