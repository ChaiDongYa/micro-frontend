# 无界子应用：生命周期与预加载

本文说明在本仓库中如何接入 **无界（Wujie）** 的 **生命周期钩子**、**`preloadApp` 预加载**，以及与 **`wujie-vue3` 的 `<WujieVue>`** 的关系。

---

## 1. 生命周期一览

类型定义来自无界（`lifecycle`、`loadErrorHandler`），含义如下。

| 钩子 | 类型 | 触发时机 |
|------|------|----------|
| **beforeLoad** | `(appWindow: Window) => any` | 子应用开始加载静态资源**之前** |
| **beforeMount** | `(appWindow: Window) => any` | 子应用即将调用 **`window.__WUJIE_MOUNT`** **之前** |
| **afterMount** | `(appWindow: Window) => any` | **`__WUJIE_MOUNT`** 执行**之后** |
| **beforeUnmount** | `(appWindow: Window) => any` | 子应用即将调用 **`window.__WUJIE_UNMOUNT`** **之前** |
| **afterUnmount** | `(appWindow: Window) => any` | **`__WUJIE_UNMOUNT`** 执行**之后** |
| **activated** | `(appWindow: Window) => any` | **保活**（`alive: true`）下，从隐藏状态**再次进入**该子应用时 |
| **deactivated** | `(appWindow: Window) => any` | **保活**下，**离开**该子应用（切到其它路由/隐藏）时 |
| **loadError** | `(url: string, e: Error) => any` | 子应用加载**某个资源失败**时 |

**参数 `appWindow`**：除 `loadError` 外，均为子应用 **iframe 沙箱内的 `window`**，不是主应用页面的 `window`。主应用里若需访问主文档，仍用外层的 `window`。

**`activated` / `deactivated`**：仅在 **`alive: true`** 时才有意义；非保活模式以 unmount 流程为主。

---

## 2. 怎么「调用」这些钩子

无界在内部加载流程的固定阶段**自动调用**你传入的函数；业务侧只需**把函数交给无界**，无需自己找时机执行 `beforeLoad()` 等。

本仓库主应用通过 **`wujie-vue3`** 的 **`<WujieVue>`** 挂载子应用，生命周期以 **Vue 组件 props** 形式传入（模板里用 **kebab-case**）：

```vue
<WujieVue
  :name="subAppConfig.name"
  :url="subAppConfig.url"
  :alive="subAppConfig.alive"
  :degrade="subAppConfig.degrade !== false"
  :props="mergedProps"
  :sync="true"
  :before-load="onWujieBeforeLoad"
  :before-mount="onWujieBeforeMount"
  :after-mount="onWujieAfterMount"
  :before-unmount="onWujieBeforeUnmount"
  :after-unmount="onWujieAfterUnmount"
  :activated="onWujieActivated"
  :deactivated="onWujieDeactivated"
  :load-error="onWujieLoadError"
/>
```

**实现位置**：`apps/main/src/views/SubApp.vue`。开发环境下上述除 `loadError` 外的钩子会通过 `wujieLifecycleLog` 在控制台输出 **`[无界 lifecycle]`** 日志；生产环境仅 `loadError` 默认仍会 `console.error`（可按需收敛为上报或主应用 Toast）。

### 2.1 与 `@load` / `@error` 的区别

| API | 性质 | 说明 |
|-----|------|------|
| **`:before-load` 等** | 传给无界 **`startApp`** 的 **lifecycle** | 由无界在加载各阶段回调，参数多为子应用 **`appWindow`** |
| **`@load` / `@error`** | **Vue 组件向父级 emit 的事件** | `wujie-vue3` 内部通过无界 **`bus`** 转发，签名与文档以组件源码为准 |

二者可并存：生命周期做埋点、权限注入等；`@load` / `@error` 做与 Vue 父组件绑定的 UI 或日志。

---

## 3. `preloadApp` / `setupApp` 中的生命周期

若使用 **`preloadApp`** 或 **`setupApp`**（从 **`wujie`** 或 **`WujieVue.preloadApp` / `WujieVue.setupApp`** 引入），可在**同一配置对象**上挂载与 `startApp` 相同的字段，例如：

```ts
import { preloadApp, setupApp } from 'wujie'

setupApp({
  name: 'app-order',
  url: 'https://example.com',
  alive: true,
  degrade: true,
  beforeLoad(appWindow) {},
  afterMount(appWindow) {},
  loadError(url, err) {},
})

preloadApp({ name: 'app-order' }) // 与 setupApp 按 name 合并
```

**注意**：预加载与真实 `<WujieVue>` 挂载时，**`name`、`url`、`alive`、`degrade` 等应保持一致**，否则缓存与沙箱策略可能对不齐，预热效果变差。本仓库在 **`preloadOptionsFromConfig`**（`apps/main/src/wujieConfig.ts`）中与 **`subApps`** 列表对齐；**`user` / `token` / `onMessage`** 等动态 **`props`** 仅在 **`SubApp.vue`** 的 **`mergedProps`** 中合并，预加载阶段使用静态 **`props`** 即可。

---

## 4. 本仓库中的预加载策略

| 函数 | 文件 | 说明 |
|------|------|------|
| **`preloadAllSubApps`** | `wujieConfig.ts` | 遍历 **`subApps`**，对每个子应用调用 **`preloadApp`** |
| **`preloadSubAppByName(name)`** | `wujieConfig.ts` | 只预热指定 **`name`** 的子应用 |

**调用时机**：在 **`apps/main/src/views/Login.vue`** 的 **`onMounted`** 中调用 **`preloadAllSubApps()`**，使用户在登录页停留时利用浏览器空闲时间预热子应用；登录成功进入主框架后首屏切换更快。

若担心同时预热多个子应用占用带宽，可改为只调用 **`preloadSubAppByName('app-dashboard')`** 等少数入口。

---

## 5. 相关文件与文档

| 路径 | 内容 |
|------|------|
| `apps/main/src/views/SubApp.vue` | `<WujieVue>`、`mergedProps`、`onMessage`、生命周期 props |
| `apps/main/src/wujieConfig.ts` | **`subApps`**、`preloadSubAppByName`、`preloadAllSubApps` |
| `apps/main/src/views/Login.vue` | **`onMounted` → `preloadAllSubApps`** |

其它主应用与子应用通信：

- [主应用全屏 Loading](./main-global-loading.md)（`global-loading` + `bus`）
- [React 子应用打开主应用全局弹窗](./react-global-dialog.md)（`global-dialog` + `onMessage`）

更完整的 API 以当前依赖版本 **`node_modules/wujie/esm/index.d.ts`** 中的 **`baseOptions` / `preOptions` / `startOptions`** 为准。
