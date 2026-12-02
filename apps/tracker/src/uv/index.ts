import type { UvDto, TrackerConfig } from "@en/common";
import FingerprintJS from "@fingerprintjs/fingerprintjs";
import { UAParser } from "ua-parser-js";
import { reportFetch } from "@/report";

// 解析 navigator.userAgent，得到浏览器/系统/设备这类"描述性"信息。
// 只用于报表维度展示，不参与去重：UA 会随版本升级变化，也可能被伪造。
export const getBrowserInfo = () => {
  const ua = new UAParser();
  return {
    browser: ua.getBrowser().name || "unknown",
    os: ua.getOS().name || "unknown",
    // 桌面浏览器的 UA 通常解析不出 device.type（undefined），兜底为 desktop
    device: ua.getDevice().type || "desktop",
  };
};

// UV（独立访客）上报：算浏览器指纹 → 连同设备信息发给后端 → 换回后端的访客 ID。
// 必须先于其他埋点执行：PV/事件/错误都要挂在这个访客 ID 下才有归属。
export const getFingerprint = async (config: TrackerConfig) => {
  const browserInfo = getBrowserInfo();
  // load() 异步是因为要初始化采集组件；get() 异步是因为 Canvas/音频等特征要实际执行才能采到
  const fp = await FingerprintJS.load();
  const result = await fp.get();
  // visitorId 由几十个浏览器特征（Canvas、WebGL、字体、时区等）哈希而成，
  // 清 Cookie / 无痕模式下大概率仍不变，所以比 Cookie 更适合做 UV 去重键。
  // 注意是概率性稳定（浏览器大版本升级可能变），UV 统计容忍这点误差。
  const body: UvDto = {
    userId: config.userId,
    anonymousId: result.visitorId,
    browser: browserInfo.browser,
    os: browserInfo.os,
    device: browserInfo.device,
  };
  // 上报给后端。这里用 reportFetch 而非 sendBeacon，因为需要拿响应（访客 ID），
  // sendBeacon 发后不管、读不到返回值。
  let url = config.baseUrl + config.uv.api;
  const res = await reportFetch(url, body);
  // 返回的不是前端指纹 visitorId，而是后端用 anonymousId 查/建 Visitor 记录后的数据库 ID：
  // 指纹负责"认人"（去重键），访客 ID 负责业务关联（后续埋点的外键）。
  return res.data; //访客ID
};
