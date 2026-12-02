// sendBeacon 上报：请求交给浏览器进程异步发送，页面卸载（刷新/关闭/跳转）后依然能送达，
// 适合在 visibilitychange / pagehide 时机批量上报攒在内存里的埋点数据。
// 代价：只能 POST、拿不到响应，返回值仅表示"是否成功入队"（体积上限约 64KB）。
export const report = (url: string, body: any) => {
  // 直接传字符串时 Content-Type 是 text/plain，包成 JSON 类型的 Blob 才能让后端按 JSON 解析
  const blob = new Blob([JSON.stringify(body)], { type: "application/json" });
  navigator.sendBeacon(url, blob);
};

// fetch + keepalive 上报：keepalive 让请求同样具备"页面卸载后继续发送"的能力，
// 相比 sendBeacon 能拿到响应（可做确认/重试），支持自定义方法和 header。
// 注意：keepalive 请求共享约 64KB 配额，超限会抛错；老 Safari 不支持 keepalive。
export const reportFetch = async (url: string, body: any) => {
  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(body),
    keepalive: true,
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.json();
};
