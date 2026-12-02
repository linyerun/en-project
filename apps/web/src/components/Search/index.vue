<template>
  <Transition name="fade">
    <div v-if="isShow" class="fixed inset-0 shadow-lg z-50 p-30 pt-20">
      <div
        :class="
          wordList.length > 0
            ? 'rounded-tr-[10px] rounded-tl-[10px]'
            : 'rounded-[10px]'
        "
        class="flex items-center gap-2 shadow-lg w-1/2 mx-auto p-3 bg-white"
      >
        <el-icon size="20">
          <Search />
        </el-icon>
        <input
          v-focus
          placeholder="搜索"
          type="text"
          v-model="search"
          class="w-full h-full text-sm border-none rounded-lg p-2 focus:outline-none"
        />
      </div>
      <div
        v-if="wordList.length > 0"
        class="w-1/2 mx-auto max-h-125 border-t border-gray-200 overflow-y-auto"
      >
        <div
          @click="copyWord(item.word)"
          v-for="item in wordList"
          :key="item.id"
          class="bg-white hover:bg-blue-50 text-gray-800 p-4 cursor-pointer shadow-sm hover:shadow-md"
        >
          <div class="text-sm font-semibold text-blue-600 mb-1">
            {{ item.word }}
          </div>
          <div
            v-html="item.translation"
            class="text-sm text-gray-700 mb-1 overflow-hidden line-clamp-2"
          />
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, customRef } from "vue";
import { Search } from "@element-plus/icons-vue";
import type { Word } from "@en/common";
import { getWordBookList } from "@/apis/word-book";
import { ElMessage } from "element-plus";

const wordList = ref<Word[]>([]); //搜索结果
const isShow = ref(false); //用来展示弹框的显示和隐藏的
let timer: ReturnType<typeof setTimeout> | null = null;
const search = customRef((track, trigger) => {
  let value = ""; //默认值
  return {
    get() {
      track(); // 告诉 Vue“当前有代码正在读取这个值，请收集依赖”
      return value;
    },
    set(newValue: string) {
      value = newValue;
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        console.log(value);
        getList();
        trigger(); // 告诉 Vue“值已经改变，请通知所有依赖它的地方重新运行（如重新渲染）”
      }, 500);
    },
  };
}); //搜索的一个值
const getList = async () => {
  const res = await getWordBookList({
    word: search.value,
    page: 1,
    pageSize: 20,
  });
  if (res.success) {
    wordList.value = res.data.list;
  }
};
const copyWord = (word: string) => {
  try {
    navigator.clipboard.writeText(word); // localhost/https 才允许使用
    ElMessage.success("复制成功");
  } catch (error) {
    ElMessage.error("复制失败");
  }
};
window.addEventListener("keydown", (e: KeyboardEvent) => {
  // ctrl+f 和 command+f
  if (e.key === "f" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault(); // 拒绝打开浏览器的搜索框
    isShow.value = true;
    document.body.style.overflow = "hidden"; // 达到的效果就是隐藏body页面的滚轮
  }
  //esc
  if (e.key === "Escape") {
    isShow.value = false;
    search.value = "";
    document.body.style.overflow = "auto"; // 恢复滚轮
  }
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.5);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: scale(1);
}
</style>
