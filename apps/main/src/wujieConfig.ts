import { preloadApp } from "wujie";

export interface SubAppConfig {
  name: string;
  path: string;
  url: string;
  /**
   * 保活：不销毁子应用沙箱，与反复切换配合更好
   */
  alive?: boolean;
  /**
   * 降级为普通 iframe 渲染，不用 WebComponent+Shadow，避免子应用再次 mount 时动态样式在 Shadow 内异常
   */
  degrade?: boolean;
  props?: Record<string, any>;
}

export const subApps: SubAppConfig[] = [
  {
    name: "app-order",
    path: "/order",
    url: import.meta.env.VITE_ORDER_URL || "http://localhost:3001",
    alive: true,
    degrade: true,
    props: { baseApi: "/api/order", prefix: "/order" },
  },
  {
    name: "app-user",
    path: "/user",
    url: import.meta.env.VITE_USER_URL || "http://localhost:3002",
    alive: true,
    degrade: true,
    props: { baseApi: "/api/user", prefix: "/user" },
  },
  {
    name: "app-dashboard",
    path: "/dashboard",
    url: import.meta.env.VITE_DASHBOARD_URL || "http://localhost:3003",
    alive: true,
    degrade: true,
    props: { baseApi: "/api/dashboard", prefix: "/dashboard" },
  },
  {
    name: "app-react-demo",
    path: "/react-demo",
    url: import.meta.env.VITE_REACT_DEMO_URL || "http://localhost:3004",
    alive: true,
    degrade: true,
    props: { baseApi: "/api/react-demo", prefix: "/react-demo" },
  },
];

/** 与 `<WujieVue>` 尽量一致；动态字段（user、token、onMessage 等）由主应用在挂载时合并 */
function preloadOptionsFromConfig(app: SubAppConfig) {
  return {
    name: app.name,
    url: app.url,
    alive: app.alive,
    degrade: app.degrade !== false,
    props: app.props,
  };
}

/**
 * 按 name 预加载单个子应用（无界内部使用 requestIdleCallback，不阻塞首屏）。
 * 动态 props（user、token、onMessage 等）在 SubApp 挂载时由主应用合并。
 */
export function preloadSubAppByName(name: string) {
  if (typeof window === "undefined") return;
  const app = subApps.find((a) => a.name === name);
  if (!app) return;
  preloadApp(preloadOptionsFromConfig(app));
}

/** 登录页等场景：空闲时预热全部已配置的子应用 */
export function preloadAllSubApps() {
  if (typeof window === "undefined") return;
  for (const app of subApps) {
    preloadApp(preloadOptionsFromConfig(app));
  }
}
