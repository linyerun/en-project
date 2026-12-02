<script setup lang="ts">
import ModelViewer from "./ModelViewer.vue";
import LoginForm from "./LoginForm.vue";
import RegisterForm from "./RegisterForm.vue";
import { ref, inject } from "vue";
import { IS_SHOW_LOGIN, type LoginType } from "./types.ts";

const isShowLogin = inject(IS_SHOW_LOGIN, ref(false));
// 用于接受模型子组件传递过来的切换注册/登录界面信息的属性
const loginType = ref<LoginType>("login");
const changeType = (url: LoginType) => {
  loginType.value = url;
};
// 按esc隐藏登录页面
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    isShowLogin.value = false;
  }
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

<template>
  <!--  <div-->
  <!--    v-if="isShowLogin"-->
  <!--    class="fixed inset-0 bg-black opacity-30 filter blur-sm z-40"-->
  <!--  ></div>-->
  <Transition name="fade">
    <div
      v-if="isShowLogin"
      class="fixed inset-30 flex items-center justify-center z-50"
    >
      <div
        class="w-300 h-175 bg-white rounded-[20px] shadow-2xl overflow-hidden flex"
      >
        <!-- 左侧 3D 模型区域 -->
        <ModelViewer @changeType="changeType" ref="modelViewerRef" />

        <!-- 右侧登录表单区域 -->
        <div class="flex-1 flex flex-col justify-center px-12 py-10 bg-white">
          <LoginForm v-if="loginType === 'login'" />
          <RegisterForm v-if="loginType === 'register'" />
          <div class="mt-6 text-center">
            <div
              class="flex items-center justify-center gap-4 text-sm text-gray-500"
            >
              <span
                class="cursor-pointer hover:text-indigo-600 transition-colors"
                >忘记密码？</span
              >
              <span class="text-gray-300">|</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
