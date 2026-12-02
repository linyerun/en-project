import { createRouter, createWebHistory } from "vue-router";
import home from "@/router/home";
import wordBook from "@/router/word-book";
import course from "@/router/course";
import setting from "@/router/setting";
import chat from "@/router/chat";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...home, //主页
    ...wordBook, //词库
    ...course, // 课程
    ...setting, // 个人信息设置
    ...chat, // AI对话窗口
  ],
});

export default router;
