import type { TrackerConfig } from "@en/common";
import { getFingerprint } from "@/uv";
import { reportEvent } from "@/event";
import { reportError } from "@/error";
import { reportPv } from "@/pv";
import { reportPerformance } from "@/performance";
import { reportFetch } from "@/report";

export class Tracker {
  private visitorId: string = "";
  private readonly config: TrackerConfig;
  private readonly initPromise: Promise<void> | null = null;

  constructor(config: TrackerConfig) {
    this.config = config;
    this.initPromise = (async () => {
      this.visitorId = await getFingerprint(config);
      reportEvent(this.visitorId, config); //事件上报目前没有visitorId先随便写一个
      reportError(this.visitorId, config); //错误上报目前没有visitorId先随便写一个
      reportPv(this.visitorId, config); //页面上报目前没有visitorId先随便写一个
      await reportPerformance(this.visitorId, config); //性能上报目前没有visitorId先随便写一个
    })();
  }

  public async setUserId(userId: string) {
    await this.initPromise;
    let url = this.config.baseUrl + this.config.uv.updateApi;
    await reportFetch(url, {
      visitorId: this.visitorId,
      userId: userId,
    });
  }
}
