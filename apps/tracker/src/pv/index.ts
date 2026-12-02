import type { PvDto, TrackerConfig } from "@en/common";
import { report } from "@/report";

const reportView = (visitorId: string, config: TrackerConfig) => {
  let url = config.baseUrl + config.pv.api;
  const isHash = window.location.href.includes("#"); //如果携带了# 说明是hash模式
  const body: PvDto = {
    visitorId,
    url: window.location.protocol + "//" + window.location.host,
    referrer: document.referrer,
    path: isHash ? "/" + window.location.hash : window.location.pathname,
  };
  report(url, body);
};

export const reportPv = (visitorId: string, config: TrackerConfig) => {
  //初始化上报
  reportView(visitorId, config);

  //路由的模式 hash history
  window.addEventListener("hashchange", (e) => {
    reportView(visitorId, config);
  });

  //popstate 前进和后退
  window.addEventListener("popstate", (e) => {
    reportView(visitorId, config);
  });

  //获取原始的pushState方法
  //router.push无法被监听, 所以采用下面方法来处理
  const originalPushState = history.pushState;
  history.pushState = function (...args: Parameters<History["pushState"]>) {
    originalPushState.apply(this, args);
    reportView(visitorId, config);
  };

  //获取原始的replaceState方法
  //router.replace无法被监听, 所以采用下面方法来处理
  const originalReplaceState = history.replaceState;
  history.replaceState = function (
    ...args: Parameters<History["replaceState"]>
  ) {
    originalReplaceState.apply(this, args);
    reportView(visitorId, config);
  };
};
