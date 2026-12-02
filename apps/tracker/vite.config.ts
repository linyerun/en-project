import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";
import dts from "vite-plugin-dts";
export default defineConfig({
  plugins: [
    // 从根目录 entryRoot: "." 出发，把 类型声明 输出到 dist，与 package.json 的 exports-types 字段对应。
    dts({
      outDir: "dist",
      entryRoot: ".",
    }),
  ],
  build: {
    minify: true, // 压缩
    outDir: "dist", // 输出到 dist
    emptyOutDir: true, // 构建前清空
    sourcemap: false, // 不生成 sourcemap；true 让构建产出 .map 映射文件，记录"压缩产物 → 原始源码（TS/JS 行号列号）"的对应关系。
    /*
     * 以 index.ts 为入口，name: "tracker" 是 UMD/IIFE 产物挂到全局的变量名；formats: ["es","cjs","umd","iife"]
     * 输出四种格式——前两种供包管理器消费，后两种供 <script> 直接引入（CDN 场景）。
     * */
    lib: {
      entry: "index.ts",
      name: "tracker",
      fileName: "tracker",
      formats: ["es", "cjs", "umd", "iife"],
    },
  },
  server: {
    proxy: {
      "/api": {
        target: `http://localhost:3000`,
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
