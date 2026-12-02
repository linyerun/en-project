<script setup lang="ts">
import { ref, useTemplateRef, watch, nextTick } from "vue";
import {
  Position,
  DocumentCopy,
  Check,
  Mic,
  VideoPause,
} from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import type { ChatMessageList } from "@en/common";
import { marked } from "marked";
import "@/assets/css/deepseek.css";
import { useVoiceToText } from "@/hooks/useVoiceToText";

const { isRecording, start, stop } = useVoiceToText({
  lang: "zh-CN",
  continuous: true,
  interimResults: true,
});
const deepThink = ref(false); //深度思考
const webSearch = ref(false); //联网搜索
const emits = defineEmits(["onSendMessage"]);
const chatRef = useTemplateRef<HTMLDivElement>("chatRef"); //读取DOM元素
const props = defineProps<{
  list?: ChatMessageList; //消息列表 后续通过props传入
}>();
const message = ref<string>(""); //发送的内容
//发送消息
const sendMessage = () => {
  if (!message.value) return;
  emits("onSendMessage", message.value, deepThink.value, webSearch.value);
  message.value = "";
};
//Enter发送，Shift+Enter换行；输入法回车确认不触发发送
const onEnter = (e: Event | KeyboardEvent) => {
  const ke = e as KeyboardEvent;
  if (ke.isComposing || ke.shiftKey) return;
  ke.preventDefault();
  sendMessage();
};
//复制消息内容（非HTTPS环境下降级为execCommand）
const copiedIndex = ref<number | null>(null);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
const writeClipboard = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      //权限被拒时走降级
    }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand("copy");
  ta.remove();
  return ok;
};
const copyMessage = async (content: string, index: number) => {
  if (await writeClipboard(content)) {
    copiedIndex.value = index;
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => (copiedIndex.value = null), 1500);
  } else {
    ElMessage.error("复制失败，请检查浏览器剪贴板权限");
  }
};
//markdown解析HTML
const parseMarkdown = (content: string) => {
  if (!content) return "";
  return marked.parse(content);
};
//开始录音
const startRecording = () => {
  start((result) => {
    message.value = result;
  });
};
//停止录音
const stopRecording = () => {
  stop();
  // sendMessage();
};
//监听消息列表，滚动到最底部（只滚动消息区域，不影响页面）
watch(
  () => props.list,
  () => {
    nextTick(() => {
      chatRef.value?.scrollTo({
        top: chatRef.value.scrollHeight,
        behavior: "smooth",
      });
    });
  },
  {
    immediate: true,
    deep: true,
  },
);
</script>

<template>
  <div class="flex-1 h-full min-w-0 p-5 bg-purple-50 flex flex-col">
    <div ref="chatRef" class="flex-1 min-h-0 overflow-y-auto app-scroll">
      <div v-for="(item, index) in list" :key="index">
        <div
          class="group flex justify-end items-center gap-4 mt-5 mb-5 mr-5"
          v-if="item.role === 'human'"
        >
          <button
            class="p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-100 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
            :class="{ 'opacity-100! text-emerald-500!': copiedIndex === index }"
            title="复制"
            @click="copyMessage(item.content, index)"
          >
            <el-icon :size="14">
              <Check v-if="copiedIndex === index" />
              <DocumentCopy v-else />
            </el-icon>
          </button>
          <div
            class="text-sm text-white max-w-[80%] rounded-lg p-2 bg-blue-500 shadow-md whitespace-pre-wrap wrap-break-word"
          >
            {{ item.content }}
          </div>
          <div>
            <el-avatar :size="35">user</el-avatar>
          </div>
        </div>
        <div
          class="group flex justify-start items-center gap-4 mt-5 mb-5"
          v-else
        >
          <div><el-avatar :size="35">AI</el-avatar></div>
          <div>
            <div
              v-if="item.role === 'ai' && item.reasoning"
              class="text-[12px] text-gray-500 max-w-[80%] p-2"
            >
              {{ item.reasoning }}
            </div>
            <div
              v-if="item.role === 'ai' && item.content !== ''"
              class="text-sm text-gray-700 max-w-[80%] bg-white rounded-lg mt-2 deepseek-markdown"
              v-html="parseMarkdown(item.content)"
            />
          </div>
          <button
            v-if="item.content !== ''"
            class="self-end p-1.5 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-indigo-100 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
            :class="{ 'opacity-100! text-emerald-500!': copiedIndex === index }"
            title="复制"
            @click="copyMessage(item.content, index)"
          >
            <el-icon :size="14">
              <Check v-if="copiedIndex === index" />
              <DocumentCopy v-else />
            </el-icon>
          </button>
        </div>
      </div>
    </div>
    <div class="flex p-5 border-t border-gray-200 box-border flex-col gap-3">
      <!-- 功能选项 -->
      <div class="flex items-center gap-3">
        <div
          class="flex items-center gap-1 px-3 py-1 rounded-full text-xs cursor-pointer transition-all border"
          :class="
            deepThink
              ? 'bg-purple-100 border-purple-400 text-purple-700'
              : 'bg-gray-100 border-gray-200 text-gray-500 hover:bg-gray-200'
          "
          @click="deepThink = !deepThink"
        >
          <span>🧠</span>
          <span>深度思考</span>
        </div>
        <div
          class="flex items-center gap-1 px-3 py-1 rounded-full text-xs cursor-pointer transition-all border"
          :class="
            webSearch
              ? 'bg-blue-100 border-blue-400 text-blue-700'
              : 'bg-gray-100 border-gray-200 text-gray-500 hover:bg-gray-200'
          "
          @click="webSearch = !webSearch"
        >
          <span>🌐</span>
          <span>联网搜索</span>
        </div>
      </div>
      <!-- 输入框 -->
      <div class="flex">
        <el-input
          @keydown.enter="onEnter"
          type="textarea"
          :autosize="{ minRows: 2, maxRows: 6 }"
          v-model="message"
          placeholder="请输入内容，Enter 发送，Shift+Enter 换行"
          :disabled="isRecording"
        />
        <el-button
          class="ml-2"
          :icon="Position"
          type="primary"
          @click="sendMessage"
        />
        <el-button
          v-if="!isRecording"
          class="ml-2"
          :icon="Mic"
          type="primary"
          @click="startRecording"
        />
        <el-button
          v-else
          class="ml-2"
          :icon="VideoPause"
          type="primary"
          @click="stopRecording"
        />
      </div>
    </div>
  </div>
</template>
