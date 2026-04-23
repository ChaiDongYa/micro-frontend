import { createRouter, createWebHistory } from "vue-router";
import MainLayout from "@/layouts/MainLayout.vue";
import { globalStore } from "@project/shared-store";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      name: "Login",
      component: () => import("@/views/Login.vue"),
      meta: { public: true },
    },
    {
      path: "/",
      component: MainLayout,
      meta: { requiresAuth: true },
      children: [
        { path: "", redirect: "/dashboard" },
        {
          path: "home",
          name: "Home",
          component: () => import("@/views/Home.vue"),
        },
        {
          path: "order/:pathMatch(.*)*",
          name: "Order",
          component: () => import("@/views/SubApp.vue"),
          meta: { subApp: "app-order" },
        },
        {
          path: "user/:pathMatch(.*)*",
          name: "User",
          component: () => import("@/views/SubApp.vue"),
          meta: { subApp: "app-user" },
        },
        {
          path: "dashboard/:pathMatch(.*)*",
          name: "Dashboard",
          component: () => import("@/views/SubApp.vue"),
          meta: { subApp: "app-dashboard" },
        },
        {
          path: "react-demo/:pathMatch(.*)*",
          name: "ReactDemo",
          component: () => import("@/views/SubApp.vue"),
          meta: { subApp: "app-react-demo" },
        },
        {
          path: "resources/ui-frameworks",
          name: "UiFrameworkHub",
          component: () => import("@/views/UiFrameworkHub.vue"),
        },
      ],
    },
  ],
});

router.beforeEach((to) => {
  if (to.meta.public) {
    if (to.name === "Login" && globalStore.isLoggedIn()) {
      return { path: "/dashboard" };
    }
    return true;
  }
  if (!globalStore.isLoggedIn()) {
    const redirect =
      to.fullPath && to.fullPath !== "/login" ? to.fullPath : undefined;
    return {
      path: "/login",
      ...(redirect ? { query: { redirect } } : {}),
    };
  }
  return true;
});

export default router;
