# @project/design-tokens

仅包含 **`tokens.css`**（`:root` 上的 CSS 变量），无 JS、无构建步骤。

## 使用

在任意应用入口**最先**引入一次（保证变量全局可用）：

```ts
import '@project/design-tokens/tokens.css'
```

组件内样式使用 `var(--ds-color-primary)` 等，与框架无关。

## 与 Figma

建议在 Figma 中建立同名 **Variables**，导出 JSON 后与本文件对照更新；或用手工变更记录（CHANGELOG）约束版本。
