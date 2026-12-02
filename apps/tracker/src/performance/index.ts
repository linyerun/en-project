import type { PerformanceDto, TrackerConfig } from "@en/common";
import { onINP, onCLS } from "web-vitals";
import { report } from "@/report";

export const reportPerformance = async (
  visitorId: string,
  config: TrackerConfig,
) => {
  let url = config.baseUrl + config.performance.api;
  // 0s ───── 0.8s(FP) ─── 1.2s(FCP) ───── 2.0s(LCP)
  let fp = 0; //  FP  首次绘制时间(用户点击链接进入商品页。浏览器在 0.8s 时，将页面的默认灰色背景渲染到屏幕上。0.8就是FP值)
  let fcp = 0; // FCP 首次内容绘制时间(在FP(0.8s)之后，浏览器在 1.2s(FCP的值) 时，渲染出了页面的导航栏文字（如“首页”、“分类”）和一个Logo图标。)
  let lcp = 0; // LCP 最大内容绘制时间(该商品页的核心是商品主图。在 2.0s 时，这张占据屏幕最大面积的图片完成渲染，用户得以看到商品全貌。这个 2.0s 就是 LCP。如果页面在加载中出现了更大的元素，LCP的值会被更新，直到用户开始交互为止。良好的LCP应在2.5秒以内。)
  let inp = 0; // INP 交互性能指标(用户点击“加入购物车”按钮。从点击发生，到按钮状态改变（如变为“已添加”）或购物车图标数字更新，这个过程耗时 150ms。INP会记录页面中所有交互的延迟，并通常报告其中最慢的一次（忽略离群值）作为代表值。良好的INP应在200毫秒以内。)
  let cls = 0; // CLS 累积布局偏移(用户正在阅读商品描述，准备点击“立即购买”按钮。此时，一个没有预设尺寸的横幅广告突然在页面顶部加载完成，将下方的所有内容（包括“购买”按钮）瞬间向下推了 200 像素。用户原本要点按钮的手指，可能就点到了旁边的其他链接上。CLS就是用来累计量化这类“意外位移”的得分。良好的CLS应小于0.1。)

  //FP 和 FCP
  let performanceEntries = performance.getEntriesByType("paint");
  const fpEntry = performanceEntries.find(
    (entry) => entry.name === "first-paint",
  );
  const fcpEntry = performanceEntries.find(
    (entry) => entry.name === "first-contentful-paint",
  );
  if (fpEntry) {
    fp = fpEntry.startTime;
  }
  if (fcpEntry) {
    fcp = fcpEntry.startTime;
  }

  // LCP
  let lcpPromise = new Promise<{
    lcpTime: number;
    lcpObserver: PerformanceObserver;
  }>((resolve) => {
    let lcpObserver = new PerformanceObserver((entryList) => {
      resolve({
        lcpTime: entryList.getEntries().at(-1)?.startTime || 0,
        lcpObserver,
      });
    });
    lcpObserver.observe({ type: "largest-contentful-paint", buffered: true }); //buffered 历史记录和新的LCP性能都监听
  });
  const { lcpTime, lcpObserver } = await lcpPromise;
  lcpObserver.disconnect(); //断开
  lcp = lcpTime;

  // INP
  onINP((metric) => {
    inp = metric.value;
  });

  //CLS
  onCLS((metric) => {
    cls = metric.value;
  });

  /*
   这个事件会在页面可见性状态变化时触发，例如：
      用户切换到其他标签页；
      浏览器窗口被最小化 / 恢复；
      移动端 App 切到后台、锁屏、切换应用；
      页面从后台切回前台；
      关闭标签页/窗口时，浏览器通常也会先进入 hidden 状态。
   */
  window.addEventListener(
    "visibilitychange",
    () => {
      if (document.visibilityState === "hidden") {
        const body: PerformanceDto = {
          visitorId,
          fp,
          fcp,
          lcp,
          inp,
          cls,
        };
        report(url, body);
      }
    },
    { once: true },
  );
};
