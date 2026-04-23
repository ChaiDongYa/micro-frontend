# 设计令牌 + 两套实现（Vue3 / React18）怎么落地

目标：**视觉与交互规范一份**（令牌 + 文档/Figma），**组件实现两份**（Vue、React 各写各的），通过 **CSS 变量** 对齐颜色、圆角、间距、字体等。

---

## 1. 仓库分层（推荐）

```
packages/
  design-tokens/          # 仅 tokens.css（本仓库已加 @project/design-tokens）
  shared-ui/              # Vue3 组件库（现有）
  shared-ui-react/        # React18 组件库（按需新建；与 Vue 包平级）
```

- **`design-tokens`**：唯一真相来源（或可再增加 `tokens.json` 给工具链，由 CI 生成/校验 `tokens.css`）。  
- **`shared-ui`**：只服务 Vue；内部样式用 `var(--ds-*)`，**不要**写死 `#1677ff`（除非语义上必须例外并注释）。  
- **`shared-ui-react`**：只服务 React；**同一套变量名**，类名与 Vue 版可对齐（如 `.ds-btn`）便于设计走查。

---

## 2. 谁在什么时候 `import` 令牌 CSS？

| 应用 / 包 | 建议 |
|-----------|------|
| **主应用** | 在 `main.ts` 最前：`import '@project/design-tokens/tokens.css'`，再引 `global.css`。壳子、无子应用页面也有令牌。 |
| **Vue 组件库** | 在库入口 `index.ts` 顶部 `import '@project/design-tokens/tokens.css'`，打出来的 `dist` 会带上或要求宿主先引令牌（二选一，团队定一条规范）。 |
| **React 子应用** | 在 `main.tsx` 最前同样 `import` 一次。 |
| **独立部署的 React 仓** | npm/Git 依赖 `@project/design-tokens` 或复制 `tokens.css`，**发布前对齐版本号**。 |

原则：**每个最终页面只保证 `:root` 上变量存在一次**；避免重复 import 多份可接受，变量覆盖规则要团队约定。

---

## 3. Vue 组件里怎么用

```vue
<style scoped>
.btn {
  background: var(--ds-color-primary);
  color: #fff;
  border-radius: var(--ds-radius-md);
  padding: var(--ds-space-sm) var(--ds-space-md);
}
.btn:hover {
  background: var(--ds-color-primary-hover);
}
</style>
```

逻辑仍用 Vue（`ref`、事件、`props`）；**外观**走令牌。

---

## 4. React 组件里怎么用

```tsx
// Button.tsx
export function Button(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="ds-btn" {...props} />
}
```

```css
/* Button.module.css 或全局 ds 层 */
.ds-btn {
  background: var(--ds-color-primary);
  color: #fff;
  border-radius: var(--ds-radius-md);
  padding: var(--ds-space-sm) var(--ds-space-md);
  font-family: var(--ds-font-family);
  font-size: var(--ds-font-size-base);
  border: none;
  cursor: pointer;
}
.ds-btn:hover {
  background: var(--ds-color-primary-hover);
}
```

与 Vue 版 **同一套变量**，差异只在 **框架语法**。

---

## 5. Figma 怎么对齐

1. 在 Figma **Variables** 中建 **Color / Number / String** 与 `--ds-*` 命名对应（可带 `ds/` 前缀再在导出脚本里转成 `--ds-`）。  
2. 发版流程：**设计更新 Variables → 导出 JSON → 更新 `tokens.css`（或脚本生成）→ 发 npm/合并 PR**。  
3. 可选：用 **Tokens Studio** 等插件做 Figma ↔ JSON ↔ CSS 同步，减少手写错误。

---

## 6. 维护「两套代码」的节奏

| 工作项 | 建议 |
|--------|------|
| 新增组件 | 设计稿评审 → 先定是否影响令牌；再 **Vue、React 各实现一版**，用 Storybook/Ladle 各建一页对照。 |
| 只改颜色/间距 | **只改 `design-tokens`**，两边组件一般不用改。 |
| 改交互 | 两边各自改逻辑；**跨框架行为**写在文档里（键盘、焦点、无障碍）。 |
| 版本 | `design-tokens` 用 **semver**；大改色发 major，Vue/React 包在 changelog 里写「依赖 tokens@x」。 |

---

## 7. 与本 monorepo 的当前状态

- 已新增 **`packages/design-tokens`**（`tokens.css`）。  
- **主应用**、**`shared-ui` 入口`**、**`react-demo`** 已增加对令牌的引入（见对应 `main.ts` / `index.ts` / `main.tsx`）。  

后续若要独立 **`packages/shared-ui-react`**：复制本流程，React 组件单独发 `@project/shared-ui-react`，依赖同一 `@project/design-tokens` 即可。
