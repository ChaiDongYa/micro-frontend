# 架构说明

本仓库为 pnpm + Turbo 管理的 Monorepo，主应用通过 **Wujie** 加载子应用，共享类型、工具、UI、API 与全局状态包。

- **主应用** (`apps/main`)：布局、菜单、Wujie 子应用壳、路由与代理。
- **子应用** (`apps/app-order`、`app-user`、`app-dashboard`)：独立 Vite 构建，可在 Wujie 与独立（Hash）模式下运行。
- **共享包**（`packages/*`）：可复用逻辑与组件；开发时通过 Vite `alias` 直接指向源码以便无需先全量 `build:shared` 即可启动（生产构建前仍建议先构建共享包）。

更完整说明见项目根目录 `micro-frontend-doc.md`。
