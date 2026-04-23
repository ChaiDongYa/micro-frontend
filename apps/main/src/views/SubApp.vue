<template>
  <WujieVue
    v-if="subAppConfig"
    :key="String(subAppConfig.name)"
    :width="width"
    :height="height"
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
    @load="onLoad"
    @error="onError"
  />
  <div v-else class="sub-app-loading">
    <div class="loading-spinner" />
    <p>加载中...</p>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import WujieVue from "wujie-vue3";
import { subApps } from "@/wujieConfig";
import { globalStore } from "@project/shared-store";
import { bus } from "@project/shared-utils";

const route = useRoute();
const router = useRouter();
const width = ref("100%");
const height = ref("calc(100vh - 120px)");

const subAppConfig = computed(() => {
  const appName = route.meta.subApp as string;
  return subApps.find((app) => app.name === appName);
});

const mergedProps = computed(() => {
  const baseProps = subAppConfig.value?.props || {};
  return {
    ...baseProps,
    user: globalStore.state.user,
    token: globalStore.state.user?.token,
    theme: globalStore.state.app.theme,
    onNavigate: (path: string) => {
      const mainPrefix = `/${String(subAppConfig.value?.name).replace(
        "app-",
        "",
      )}`;
      // 仍在本子应用前缀下（如 /order/xxx）：交给子应用路由 + 无界 sync，主应用不抢导航
      if (path.startsWith(mainPrefix)) return;
      if (/^https?:\/\//i.test(path)) {
        window.location.href = path;
        return;
      }
      // 主应用内其它微应用路径（如 /user/list）：SPA 跳转，避免整页刷新
      if (path.startsWith("/")) {
        router.push(path);
        return;
      }
      window.location.href = path;
    },
    onMessage: (type: string, payload: any) => {
      switch (type) {
        case "toast":
          console.log(`[Toast] ${payload.message}`);
          break;
        case "refresh":
          console.log(`[Refresh] ${JSON.stringify(payload)}`);
          break;
        case "global-dialog":
          bus.emit("global-dialog:open", {
            title: payload?.title ?? "提示",
            message: payload?.message,
          });
          break;
        case "global-loading":
          if (payload?.visible === false) {
            bus.emit("global-loading:hide");
          } else {
            bus.emit("global-loading:show", {
              message: payload?.message,
            });
          }
          break;
      }
    },
  };
});

/** 无界 lifecycle：参数为子应用 iframe 内的 window（沙箱环境） */
function wujieLifecycleLog(phase: string, appWindow: Window) {
  if (!import.meta.env.DEV) return;
  console.log(
    `[无界 lifecycle][${subAppConfig.value?.name ?? "?"}] ${phase}`,
    appWindow,
  );
}

const onWujieBeforeLoad = (appWindow: Window) =>
  wujieLifecycleLog("beforeLoad（拉静态资源前）", appWindow);
const onWujieBeforeMount = (appWindow: Window) =>
  wujieLifecycleLog("beforeMount（__WUJIE_MOUNT 前）", appWindow);
const onWujieAfterMount = (appWindow: Window) =>
  wujieLifecycleLog("afterMount（__WUJIE_MOUNT 后）", appWindow);
const onWujieBeforeUnmount = (appWindow: Window) =>
  wujieLifecycleLog("beforeUnmount（__WUJIE_UNMOUNT 前）", appWindow);
const onWujieAfterUnmount = (appWindow: Window) =>
  wujieLifecycleLog("afterUnmount（__WUJIE_UNMOUNT 后）", appWindow);
const onWujieActivated = (appWindow: Window) =>
  wujieLifecycleLog("activated（保活：再次进入）", appWindow);
const onWujieDeactivated = (appWindow: Window) =>
  wujieLifecycleLog("deactivated（保活：离开）", appWindow);
const onWujieLoadError = (url: string, e: Error) => {
  console.error(
    `[无界 loadError][${subAppConfig.value?.name ?? "?"}]`,
    url,
    e,
  );
};

const onLoad = (_appWindow: Window) => {
  console.log(`[主应用] ${subAppConfig.value?.name} 加载完成`);
};
const onError = (e: Error) => {
  console.error("[主应用] 子应用加载失败", e);
};
</script>

<style scoped>
.sub-app-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: calc(100vh - 120px);
  color: #999;
}
.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f0f0f0;
  border-top-color: #1677ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
