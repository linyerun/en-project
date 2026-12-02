import type { EventDto, TrackerConfig } from "@en/common";
import { report } from "@/report";

export const reportEvent = (visitorId: string, config: TrackerConfig) => {
  const ButtonName = "BUTTON";
  const SpanName = "SPAN";

  let url = config.baseUrl + config.event.api;

  document.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    // 点击目标是 BUTTON
    if (target.nodeName === ButtonName) {
      sendEvent(visitorId, url, e);
    }
    // 点击目标是 SPAN 且其父元素是 BUTTON
    if (
      target.nodeName === SpanName &&
      target.parentElement?.nodeName === ButtonName
    ) {
      sendEvent(visitorId, url, e);
    }
  });
};

const sendEvent = (visitorId: string, url: string, e: MouseEvent) => {
  const target = e.target as HTMLElement;
  const react = target.getBoundingClientRect();
  const body: EventDto = {
    visitorId, //访客ID
    event: e.type, //事件类型
    payload: {
      x: react.left.toFixed(2) || 0, // 点击位置X
      y: react.top.toFixed(2) || 0, // 点击位置Y
      width: react.width.toFixed(2) || 0, // 点击位置宽度
      height: react.height.toFixed(2) || 0, // 点击位置高度
      text: target.textContent, // 点击元素文本
    },
    url: window.location.href, // 当前页面URL
  };
  report(url, body);
};
