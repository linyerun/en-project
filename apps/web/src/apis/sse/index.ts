import { fetchEventSource } from "@microsoft/fetch-event-source";
import type { Method } from "axios";

export const CHAT_URL = "/api/ai/v1/chat";

export const sse = <T, V = any>(
  url: string,
  method: Method = "POST",
  body: V,
  callback?: (data: T) => void,
  errorCallback?: (error: Error) => void,
  completeCallback?: () => void,
) => {
  fetchEventSource(url, {
    method: method.toLowerCase(),
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    onmessage: (event) => {
      callback?.(JSON.parse(event.data) as T);
    },
    onerror: (error) => {
      // 抛出错误才能终止库内置的自动重试，让 Promise 进入 .catch；不抛则会无限重连
      throw error;
    },
  })
    .then(() => {
      // 服务器正常关闭连接、流接收完毕才会走到这里；数据已在 onmessage 中逐条回调
    })
    .catch((error: Error) => {
      errorCallback?.(error);
    })
    .finally(() => {
      // 正常结束和异常结束都会执行，适合收尾（如关闭 loading）
      completeCallback?.();
    });
};
