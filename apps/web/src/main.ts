import "@/assets/base.css";

import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";

import "element-plus/dist/index.css";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import piniaPluginPersistedState from "pinia-plugin-persistedstate";

import FocusDirective from "@/directives/focus.ts";

const pinia = createPinia(); // 创建 Pinia 实例
pinia.use(piniaPluginPersistedState); // 使用 Pinia 持久化状态

const app = createApp(App);
app.use(FocusDirective); // 自定义聚焦指令
app.use(pinia); // 使用 Pinia
app.use(ElementPlus, { locale: zhCn }); // 使用 ElementPlus, 并且把组件默认的英文样式改为中文
app.use(router); // 使用路由
app.mount("#app"); // 挂载
