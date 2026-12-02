import { Injectable, OnModuleInit } from '@nestjs/common';
import { ResponseService } from '@libs/shared';
import { ConfigService } from '@nestjs/config';
import { ChatDto, ChatRoleType } from '@en/common';
import { PostgresSaver } from '@langchain/langgraph-checkpoint-postgres';
import { AIMessageChunk, createAgent } from 'langchain';
import { chatMode } from '../prompt/prompt.mode.js';
import { ChatDeepSeek } from '@langchain/deepseek';
import { DsSearchService } from './ds.search.js';
import { HumanMessage, SystemMessage } from 'langchain';

@Injectable()
export class ChatService implements OnModuleInit {
  constructor(
    private readonly responseService: ResponseService,
    private readonly configService: ConfigService,
    private readonly dsSearchService: DsSearchService,
  ) {}

  private checkpointer: PostgresSaver;
  private ds: ChatDeepSeek;
  private dsWithThinking: ChatDeepSeek;

  async onModuleInit() {
    // 1.初始化这个checkpoint
    this.checkpointer = PostgresSaver.fromConnString(
      this.configService.get<string>('AI_DATABASE_URL')!,
    );
    await this.checkpointer.setup();

    // 2.创建deepseek
    this.ds = new ChatDeepSeek({
      apiKey: this.configService.get<string>('DEEPSEEK_API_KEY'), //从环境变量中获取api key
      model: this.configService.get<string>('DEEPSEEK_API_MODEL'), //从环境变量中获取模型
      temperature: 1.3, //1.3翻译 + 通用对话
      maxTokens: 4396, //token限制
      modelKwargs: {
        thinking: { type: 'disabled' },
      },
    });

    this.dsWithThinking = new ChatDeepSeek({
      apiKey: this.configService.get<string>('DEEPSEEK_API_KEY'), //从环境变量中获取api key
      model: this.configService.get<string>('DEEPSEEK_API_MODEL'), //从环境变量中获取模型
      temperature: 1.3, //1.3翻译 + 通用对话
      maxTokens: 18000, //token限制
      modelKwargs: {
        thinking: { type: 'enabled' },
        reasoning_effort: 'low',
      },
    });
  }

  async streamCompletion(createChatDto: ChatDto) {
    // 拿基础提示词
    const promptObject = chatMode.find(
      (item) => item.role === createChatDto.role,
    );
    if (!promptObject) {
      throw new Error('模式不存在');
    }
    let prompt = promptObject.prompt;

    // 如果开启了联网搜索增强提示词
    if (createChatDto.webSearch) {
      let query = createChatDto.content;
      if (query.length > 128) {
        const res = await this.ds.invoke([
          new SystemMessage(
            '帮我把下面用户的问题提炼成浏览器搜索的问题，提炼后的内容不能超过127个字符',
          ),
          new HumanMessage(query),
        ]);
        query = res.content as string;
      }
      const results = await this.dsSearchService.search({
        query: query,
        count: 5,
        needContent: true,
      });
      if (results.length > 0) {
        let webSearchPrompt = results
          .map(
            (item) => `
标题：${item.title}
链接：${item.url}
摘要：${item.summary.replace(/\n/g, ' ')}
网站名称：${item.site_name}
网站logo：${item.site_icon}
发布时间：${item.date}`,
          )
          .join('\n');
        prompt += `以下是搜索结果：${webSearchPrompt}\n\n\n请结合搜索结果回答用户问题并且返回你参考的网站名称`;
      }
    }

    // 创建agent
    const agent = createAgent({
      model: createChatDto.deepThink ? this.dsWithThinking : this.ds, //模型
      systemPrompt: prompt, // 系统提示词
      checkpointer: this.checkpointer, // 检查点
    });

    // 组装thread_id
    const id = `${createChatDto.userId}-${createChatDto.role}`;

    // 返回的是一个迭代器
    return agent.stream(
      {
        messages: [{ role: 'human', content: createChatDto.content }],
      },
      {
        configurable: { thread_id: id }, //用于做会话隔离 + 历史记录存储
        streamMode: 'messages', //流式输出模式
      },
    );
  }

  async findAll(userId: string, role: ChatRoleType) {
    const messages = await this.checkpointer.get({
      configurable: { thread_id: `${userId}-${role}` },
    });
    const list = messages?.channel_values?.messages as AIMessageChunk[];
    if (!list) return this.responseService.success([]); //如果历史记录为空，则返回空数组
    return this.responseService.success(
      list.map((item) => ({
        content: item.content,
        role: item.type,
      })),
    );
  }
}
