<script setup lang="ts">
import { provide, ref, watch } from "vue";
import Search from "@/components/Search/index.vue";
import Login from "@/components/Login/index.vue";
import { useSocket } from "@/hooks/useSocket.ts";
import { useUserStore } from "./stores/user";
import { IS_SHOW_LOGIN } from "@/components/Login/types.ts";
import { Tracker } from "@en/tracker";

// 在根组件注入, 其他组件都能通过inject获取
provide(IS_SHOW_LOGIN, ref(false)); // 是否显示登录框 并且扩展为全局调用 默认不显示

// 开启埋点统计
const tracker = new Tracker({
  baseUrl: "/api/v1",
  uv: {
    api: "/tracker/uv",
    updateApi: "/tracker/update-uv",
  },
  pv: {
    api: "/tracker/pv",
  },
  event: {
    api: "/tracker/event",
  },
  error: {
    api: "/tracker/error",
  },
  performance: {
    api: "/tracker/performance",
  },
});

const userStore = useUserStore();
const { connect, disconnect } = useSocket();
watch(
  () => userStore.user?.id,
  (newVal) => {
    if (newVal) {
      tracker.setUserId(newVal);
      connect();
    } else {
      disconnect();
    }
  },
  { immediate: true },
);
</script>

<template>
  <RouterView />
  <Search />
  <Login />
</template>

<style scoped></style>
