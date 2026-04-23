# React 子应用（独立仓库）打开主应用全局弹窗

主应用通过无界（Wujie）向子应用注入 `props.onMessage`。子应用在 **iframe 沙箱内**调用该函数，即可让主应用执行已实现的逻辑（例如打开挂在主文档 `body` 上的 `GlobalHostDialog`）。

本文约定：**消息类型**为字符串 `global-dialog`，**载荷**为 `{ title: string; message?: string }`。

---

## 1. 原理简述

| 步骤 | 说明 |
|------|------|
| 1 | 子应用在运行时读取无界提供的 **`window.$wujie.props`**（与官方一致）。 |
| 2 | 调用 **`props.onMessage('global-dialog', { title, message })`**。 |
| 3 | 主应用 `SubApp.vue` 中 `onMessage` 收到后 **`bus.emit('global-dialog:open', …)`**。 |
| 4 | 主应用 `GlobalHostDialog` 监听 `bus`，展示全屏蒙层弹窗。 |

> **不要**在 React 仓库里直接 `import` 主仓库的 `mitt`：子应用与主应用不在同一 JS 进程，各自打包的 `bus` 不是同一个实例。必须通过 **`onMessage`** 这条无界通道。

**相关文档**：[主应用全屏 Loading](./main-global-loading.md)（`showGlobalLoading` / `hideGlobalLoading`，与本文同一套 `notifyMain` → `SubApp` → `bus` 通道）。

---

## 2. 如何判断是否在无界环境中

无界在**子应用 iframe 沙箱**里会挂标识与 API，可在浏览器端用下面方式判断（与 Vue 子应用 `main.ts` 里 `if (window.__POWERED_BY_WUJIE__)` 一致）。

### 2.1 推荐：`__POWERED_BY_WUJIE__`

无界在子应用 `window` 上写入 **`__POWERED_BY_WUJIE__ = true`**，用于区分「被主应用嵌入」与「子应用单独打开」。

```ts
export function isInsideWujie(): boolean {
  return typeof window !== 'undefined' && Boolean((window as any).__POWERED_BY_WUJIE__)
}
```

- **为 `true`**：当前 JS 运行在**无界子应用**文档里（可认为具备调用 `$wujie.props` 的前提，具体 API 仍以挂载时机为准）。  
- **为 `false` / undefined**：一般是 **localhost 单独起 React**、或顶层主应用页面。

### 2.2 辅助：`$wujie` / `__WUJIE`

主应用通过无界注入子应用后，子应用 `window` 上通常还有：

| 全局变量 | 含义 |
|----------|------|
| **`window.$wujie`** | `provide` 对象，含 **`props`**（`onMessage`、`user`、`token` 等）、`bus`、`location` 等（以无界版本为准）。 |
| **`window.__WUJIE`** | 无界沙箱实例；**`props` 在 `__WUJIE.provide.props`**，与 `$wujie.props` 同源。 |

```ts
/** 是否已拿到主应用下发的 props（一般在 mount 之后才有 onMessage） */
export function hasWujieProps(): boolean {
  if (typeof window === 'undefined') return false
  const w = window as any
  return typeof w.$wujie?.props?.onMessage === 'function'
}
```

注意：**`__POWERED_BY_WUJIE__` 为真** 只说明在无界子应用里；**`onMessage` 是否存在** 还取决于主应用是否传入、以及是否在 **`__WUJIE_MOUNT` 执行完成** 之后访问。业务里打开全局弹窗前可写：

```ts
if (isInsideWujie() && hasWujieProps()) {
  window.$wujie!.props!.onMessage!('global-dialog', { title: '…', message: '…' })
}
```

### 2.3 不建议单独依赖的判断

- **只看 `location` / 端口**：与是否无界无必然关系，单独跑子应用也可能是同路径。  
- **与主应用同源**：同源不是无界的充分条件；仍以 **`__POWERED_BY_WUJIE__`** 为准。

---

## 3. 与 Vue 子应用里 `openGlobalDialog` 的对应关系

本仓库 Vue 子应用使用 `@project/shared-utils` 的 `openGlobalDialog`，其实现为：

```ts
notifyMain('global-dialog', payload)
// → getProps().onMessage?.('global-dialog', payload)
```

React 项目若没有安装 `@project/shared-utils`，可直接写等价调用（见下一节）。

---

## 4. React 中的推荐封装

### 4.1 类型声明（可选）

在无界子应用入口或 `global.d.ts` 中扩展 `Window`：

```ts
declare global {
  interface Window {
    __POWERED_BY_WUJIE__?: boolean
    $wujie?: {
      props?: {
        onMessage?: (type: string, payload?: unknown) => void
        /** 其他主应用下发的 props… */
      }
    }
  }
}
export {}
```

### 4.2 工具函数

```ts
// utils/hostBridge.ts
export type GlobalDialogPayload = {
  title: string
  message?: string
}

/**
 * 请求主应用打开全局弹窗（仅在被无界嵌入时有效）
 */
export function openGlobalDialogFromReact(payload: GlobalDialogPayload) {
  const onMessage = window.$wujie?.props?.onMessage
  if (typeof onMessage === 'function') {
    onMessage('global-dialog', payload)
    return true
  }
  if (process.env.NODE_ENV === 'development') {
    console.warn(
      '[openGlobalDialogFromReact] 未检测到 $wujie.props.onMessage（可能为独立运行模式）',
      payload
    )
  }
  return false
}
```

### 4.3 在组件里使用

```tsx
import { openGlobalDialogFromReact } from '@/utils/hostBridge'

function OrderToolbar() {
  return (
    <button
      type="button"
      onClick={() =>
        openGlobalDialogFromReact({
          title: '来自 React 子应用',
          message: '主应用会显示全局蒙层（含侧栏与顶栏）。'
        })
      }
    >
      打开主应用弹窗
    </button>
  )
}
```

---

## 5. 独立运行 React 项目时

本地 `npm start` 直接打开子应用（**未**被主应用嵌入）时，通常 **没有** `$wujie`，`onMessage` 不存在。建议：

- 用 `openGlobalDialogFromReact` 的返回值判断是否已通知主应用；
- 未嵌入时可降级为 **浏览器 `alert` / 自建 Modal**，或静默忽略，避免阻塞开发。

---

## 6. 主应用侧约定（勿随意改名）

主应用当前在 `SubApp.vue` 的 `onMessage` 中处理：

| `type` 参数 | 行为 |
|-------------|------|
| `global-dialog` | `payload` 需含 `title`，可选 `message` → 打开 `GlobalHostDialog` |

若需新增类型（如 `global-drawer`），应 **同时** 修改主应用 `SubApp.vue` 与本文档，并在各子应用技术栈中封装对应方法。

---

## 7. 接入无界子应用清单（React 仓库）

1. 构建产物为可部署的 SPA（如 Vite + React），供主应用 `wujieConfig` 中的 `url` 加载。  
2. 入口按无界要求暴露 **`window.__WUJIE_MOUNT` / `__WUJIE_UNMOUNT`**（与官方 React 示例一致）。  
3. 路由 **`basename`** 与主应用下发的 **`props.prefix`** 一致（与当前 Vue 子应用相同策略）。  
4. 需要主应用 UI 能力时，只通过 **`$wujie.props`** 已注入的字段通信（`onMessage`、`onNavigate`、`user`、`token` 等）。

---

## 8. 可选：在 React 仓库安装本 monorepo 的 `@project/shared-utils`

若两仓可通过 **npm 私服 / Git URL / workspace 发包** 共享依赖，React 侧可直接：

```ts
import { openGlobalDialog } from '@project/shared-utils'

openGlobalDialog({ title: '…', message: '…' })
```

需保证 **版本与主应用一致**，且子应用打包不要把主应用的 `bus` 当成跨 iframe 通信用（仍依赖 `onMessage` 实现）。

---

## 9. 排查

| 现象 | 可能原因 |
|------|----------|
| 无反应 | 未嵌入无界，或 `$wujie` 尚未注入（过早调用）。可在 `useEffect` 或业务点击回调里调用。 |
| 主应用报错 | `payload` 不是对象或缺少 `title`。 |
| 跨域 / 白屏 | 子应用 `url`、主应用代理、无界 `degrade` 等部署问题，与弹窗协议无关。 |

---

如需把「Toast / 刷新列表」等其它 `onMessage` 类型一并写进文档，可在主应用 `SubApp.vue` 的 `switch (type)` 中逐项补充说明。
