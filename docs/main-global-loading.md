# 主应用全屏 Loading（整站级）

主应用在 **`MainLayout`** 中挂载 **`GlobalHostLoading`**，通过 **`Teleport` 到主文档 `document.body`** 展示全屏遮罩与转圈文案，可盖住**侧栏、顶栏与子应用 iframe 区域**。

子应用运行在**无界 iframe** 内时，不能直接操作主窗口 DOM，需通过主应用下发的 **`props.onMessage`** 把意图传到主应用；本仓库在 **`@project/shared-utils`** 中封装为 **`showGlobalLoading` / `hideGlobalLoading`**，与全局弹窗 **`openGlobalDialog`** 使用同一套 **`notifyMain` → `SubApp.vue` → `bus`** 链路。

---

## 1. 消息约定

| 项目 | 说明 |
|------|------|
| **消息类型** | 字符串 **`global-loading`** |
| **显示** | `{ visible: true, message?: string }`（`message` 可选，用于副文案） |
| **隐藏** | `{ visible: false }` |

主应用 **`apps/main/src/views/SubApp.vue`** 在 **`onMessage`** 中根据 `visible` 分支：

- `visible === false` → **`bus.emit('global-loading:hide')`**
- 否则 → **`bus.emit('global-loading:show', { message })`**

---

## 2. 流程简述

| 步骤 | 说明 |
|------|------|
| 1 | 子应用调用 **`showGlobalLoading(message?)`**（或 **`hideGlobalLoading()`**）。 |
| 2 | **`notifyMain`** 读取无界 **`getProps().onMessage`**，发送 **`global-loading`** 与载荷。 |
| 3 | 主应用 **`SubApp.vue`** 收到后 **`bus.emit('global-loading:show' | 'global-loading:hide')`**。 |
| 4 | **`GlobalHostLoading.vue`** 监听 **`bus`**，在主文档 **`body`** 上展示或关闭全屏 Loading。 |

> 与 [React 子应用打开主应用全局弹窗](./react-global-dialog.md) 相同：**不要**在子应用里假定与主应用共用同一个 **`mitt` 实例**；跨 iframe 必须以 **`onMessage`** 为通道。

---

## 3. API（`@project/shared-utils`）

### 3.1 子应用 / 工具包中推荐

```ts
import { showGlobalLoading, hideGlobalLoading } from '@project/shared-utils'

// 显示（可选文案）
showGlobalLoading('提交中，请稍候…')

// 关闭（务必在请求结束、路由完成等时机调用，避免遮罩残留）
hideGlobalLoading()
```

### 3.2 主应用（`main`）内直接控制

主应用与子应用 **同 JS 进程**，可直接使用 **`bus`**，无需 **`notifyMain`**：

```ts
import { bus } from '@project/shared-utils'

bus.emit('global-loading:show', { message: '保存中…' })
// …
bus.emit('global-loading:hide')
```

### 3.3 事件类型（扩展 `EventMap`）

- **`global-loading:show`**：`{ message?: string }`
- **`global-loading:hide`**：`void`

定义见 **`packages/shared-utils/src/event-bus.ts`**。

---

## 4. 与「组件级 Loading」的区别

| 能力 | 主应用全屏 Loading | `shared-ui` / `shared-ui-react` 的 `<Loading />` |
|------|-------------------|--------------------------------------------------|
| 挂载位置 | 主文档 **`body`**（`GlobalHostLoading`） | 子应用/页面当前 React 或 Vue 树内 |
| 覆盖范围 | 整站壳层 + 内容区（含 iframe 外框） | 默认 **`mode="global"`** 为当前 **viewport**（在 iframe 内则只盖住子应用视口）；**`mode="container"`** 仅盖住定位父级 |
| 典型用途 | 跨子应用的统一阻塞、主应用发起的强阻塞 | 子应用内列表、表单区域加载态 |

二者可同时存在；注意 **全屏 Loading 的 `z-index`（5000）高于 `GlobalHostDialog`（4000）**，若同时打开，Loading 会盖在弹窗之上，一般业务应先关 Loading 再弹窗，或按需调整层级。

---

## 5. 相关文件

| 路径 | 作用 |
|------|------|
| `packages/shared-utils/src/bridge.ts` | `showGlobalLoading` / `hideGlobalLoading` |
| `packages/shared-utils/src/event-bus.ts` | `global-loading:show` / `hide` 事件定义 |
| `apps/main/src/views/SubApp.vue` | 将 **`global-loading`** 消息转发到 **`bus`** |
| `apps/main/src/components/GlobalHostLoading.vue` | 全屏 UI + **`Teleport`** |
| `apps/main/src/layouts/MainLayout.vue` | 挂载 **`GlobalHostLoading`**（需登录后进入主布局才存在） |
| `apps/react-demo/src/pages/Home.tsx` | 示例：全屏 Loading 约 2 秒后自动 **`hideGlobalLoading`** |

---

## 6. 登录页与未挂载 MainLayout 的说明

**`GlobalHostLoading` 挂在 `MainLayout`**，因此 **未登录访问 `/login` 时不会出现**该组件。若需要在登录页也展示整页 Loading，可再在 **`App.vue`** 或 **`Login.vue`** 中单独挂载一层，或抽出与 **`GlobalHostLoading`** 相同的 **`bus` 监听逻辑**为可复用组合式函数 / 小组件。
