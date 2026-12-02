// 运行前请设置环境变量：export DEEPSEEK_API_KEY="your_api_key"
import { ConfigService } from '@nestjs/config';
import { Injectable, OnModuleInit } from '@nestjs/common';

export interface SearchResult {
  title: string;
  url: string;
  summary: string;
  site_name: string;
  site_icon: string;
  date: string;
}

export interface SearchResponse {
  results: SearchResult[];
}

export interface SearchOptions {
  query: string;
  count?: number;
  needContent?: boolean;
}

@Injectable()
export class DsSearchService implements OnModuleInit {
  constructor(private readonly configService: ConfigService) {}

  private apiKey: string;
  private url: string;
  private timeoutMs: number;

  onModuleInit() {
    const apiKey = this.configService.get('DEEPSEEK_API_KEY');
    if (!apiKey) {
      throw new Error(
        '缺少 API Key：请传入 config.apiKey 或设置环境变量 DEEPSEEK_API_KEY',
      );
    }
    this.apiKey = apiKey as string;
    this.url = 'https://api.deepseek.com/v1/tools/search';
    this.timeoutMs = 10_000;
  }

  /**
   * 调用 DeepSeek 搜索接口，返回结果列表
   */
  async search(options: SearchOptions): Promise<SearchResult[]> {
    const { query, count = 1, needContent = false } = options;
    const response = await fetch(this.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        count,
        need_content: needContent,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      throw new Error(
        `搜索请求失败: ${response.status} ${response.statusText}`,
      );
    }

    const data = (await response.json()) as SearchResponse;
    return data.results ?? [];
  }
}
