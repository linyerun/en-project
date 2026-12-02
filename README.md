# English App（英语学习平台）

一个 pnpm monorepo 形式的英语学习应用，包含 Vue 3 前端、NestJS 后端（业务服务 + AI 服务）、自研前端埋点 SDK，以及前后端共享的公共包。

## 功能概览

- **用户体系**：注册 / 登录（JWT）、邮件验证码、用户设置
- **单词本**：单词学习记录、词书管理（WordBook）
- **课程**：课程浏览与学习进度记录，课程图片存储于 MinIO
- **AI 对话**：基于 LangChain / LangGraph + DeepSeek 的英语学习对话，支持 SSE 流式输出与上下文 checkpoint
- **支付**：支付宝支付与交易记录
- **前端监控**：自研 tracker SDK 采集 PV/UV、自定义事件、性能指标与错误，服务端落库分析

## 技术栈

| 模块 | 技术 |
| --- | --- |
| 前端 | Vue 3 + Vite + TypeScript + Pinia + Element Plus + Tailwind CSS + Three.js + GSAP |
| 服务端 | NestJS 12 (ESM) + Prisma 7 + PostgreSQL + Socket.IO |
| AI 服务 | LangChain / LangGraph + DeepSeek |
| 基础设施 | Redis (BullMQ 队列)、MinIO 对象存储、支付宝 SDK、Nodemailer |
| 埋点 SDK | Vite 库模式打包（ESM/CJS + d.ts） |

## 目录结构

```
.
├── apps/
│   ├── web/          # Vue 3 前端（Home / WordBook / Course / Chat / Setting）
│   └── tracker/      # 自研前端埋点 SDK（PV、UV、事件、性能、错误采集）
├── server/           # NestJS monorepo
│   ├── apps/
│   │   ├── server/   # 业务服务：auth、user、word-book、course、pay、tracker、socket、learn
│   │   └── ai/       # AI 服务：chat、prompt、digest
│   ├── libs/shared/  # 服务端共享代码
│   ├── prisma/       # Prisma schema（PostgreSQL）
│   └── scripts/      # rspack 单文件打包脚本（bundle）
├── packages/
│   ├── common/       # 前后端共享类型与常量（user / word / course / chat / pay / tracker）
│   └── config/       # 共享配置
└── README.md
```

## 环境依赖

- Node.js ≥ 24、pnpm ≥ 10
- PostgreSQL（业务库 + AI checkpoint 库）
- Redis（BullMQ 队列）
- MinIO（对象存储，课程图片等）
- DeepSeek API Key
- 支付宝开放平台应用（可选，仅支付功能需要）
- SMTP 邮箱账号（可选，仅邮件验证码需要）

## 快速开始

```bash
# 1. 安装依赖（prisma 等构建脚本已在 pnpm-workspace.yaml 中放行）
pnpm install

# 2. 配置环境变量
cp server/.env.example server/.env
# 填写 DATABASE_URL、AI_DATABASE_URL、REDIS_*、MINIO_*、DEEPSEEK_API_KEY 等

# 3. 初始化数据库
cd server && npx prisma db push

# 4. 回到根目录，一键启动前端 + 业务服务 + AI 服务
pnpm all
```

分开启动：

```bash
pnpm web   # 前端 Vite 开发服务
pnpm srv   # NestJS 业务服务
pnpm ai    # NestJS AI 服务
```

## 常用脚本

| 位置 | 命令 | 说明 |
| --- | --- | --- |
| 根目录 | `pnpm all` | 并发启动 web + server + ai |
| server/ | `pnpm srv:dev` / `pnpm ai:dev` | 分别启动业务 / AI 服务（watch 模式） |
| server/ | `pnpm bundle` | rspack 将 server / ai 打包为单文件 `dist-bundle/*.mjs` |
| server/ | `pnpm bundle:pack` | 打包并压缩为可部署的 tar.gz |
| server/ | `pnpm lint` | oxlint 类型感知检查 |
| server/ | `npx vitest run` | Vitest 单测（e2e 用 `vitest.config.e2e.ts`，未配置 npm script） |
| apps/tracker/ | `pnpm build` | 构建埋点 SDK（ESM/CJS + 类型声明） |
| apps/web/ | `pnpm build` | 前端生产构建（含 vue-tsc 类型检查） |

## 服务端启动说明

`server/` 是 NestJS monorepo，默认入口由 `nest-cli.json` 决定；`PORT=3001 pnpm start:dev -- ai` 可通过末尾参数选择启动 `apps/ai`，详见 [server/README.md](file:///Users/linyerun/Code/github/linyerun/en-project/server/README.md)。
