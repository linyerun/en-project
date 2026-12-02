import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueDevTools from "vite-plugin-vue-devtools";
import { Config } from "@en/config";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: Config.ports.web,
    proxy: {
      "/api/ai": {
        target: `http://localhost:${Config.ports.ai}`,
        changeOrigin: true,
      },
      "/api": {
        target: `http://localhost:${Config.ports.server}`,
        changeOrigin: true,
      },
    },
  },
  plugins: [
    vue(),
    // vueDevTools: 可以让页面有一个方便调试的小组件
    vueDevTools(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
