import type { ReviewDay } from './types'

export const reviewDay20261225: ReviewDay = {
  date: '2026-12-25',
  weekday: '周五',
  theme: 'Cloudflare 边缘全栈、队列/Worker/Redis/Kafka、RAG/Agent/Mastra 与 Better Auth',
  summary: '打通后端存储与异步架构地基，梳理 RAG、Agent、Mastra 落地 Workers 与登录鉴权。',
  topics: [
    {
      id: '2026-12-25-cloudflare-luma-recovery',
      date: '2026-12-25',
      timeLabel: '12:12 · 17:36',
      title: 'Cloudflare 五兄弟与 Luma AI 出图防重自愈',
      domain: '后端与并发',
      tags: ['R2', 'D1', 'Containers', 'Workflows', 'Hyperdrive'],
      oneLiner: 'R2 免流量费存大图、D1 记轻量账本、Workflows 每步自动存档；Luma 靠「先存 R2 再改 D1 + 租约巡检」绝不重调付费模型。',
      analogy: 'Workers = 传菜员；Containers = 重型后厨；D1 = 轻便账本；R2 = 免费云盘保险柜；Workflows = 会存档的流水线。',
      sections: [
        {
          heading: 'Luma 付费出图 3 步闭环',
          points: [
            '幂等防重 + 控流：原图指纹 + 参数版本生成幂等键，命中直接复用成片；D1 队列做 1~64 路并发控流。',
            '崩溃自愈（顺序生死攸关）：先归档 R2，再原子更新 D1 为已发布；进程崩溃租约过期后，巡检先查 R2 有图直接补状态，绝不重调付费模型。',
            '极速直传：客户端带 Accept: image/* 直连 R2 取原始流（零出口流量费），校验 Content-Length / ETag 防下残。',
            'step vs tool vs Cron：tool 由 AI 决定调不调，step 由代码写死顺序且自动存档，Cron 只是定时闹钟。',
          ],
        },
      ],
      tables: [
        {
          title: 'Cloudflare 组件定位与禁忌',
          headers: ['组件', '核心职责', '红线边界'],
          rows: [
            ['Workers', '轻量无服务器 JS/WASM', '无本地硬盘、有包体积限制'],
            ['Containers', '跑 Go/Python/FFmpeg 容器', '易重启销毁，绝不能当数据库'],
            ['D1', '无服务器边缘 SQLite（10GB）', '适合轻量元数据、幂等键、队列'],
            ['R2', '零下行流量费对象存储', '不能 SQL 查条件/改单字段，不能当数据库'],
            ['Workflows', 'step.do 断点存档 + step.sleep', '适合跨分钟昂贵多步骤流水线'],
            ['外部 PG + Hyperdrive', '重型关系库 + 边缘连接池加速', '复杂联查 / TB 级业务放外部 PG'],
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'Cloudflare Workflows 断点存档核心写法',
          language: 'ts',
          code: `const img = await step.do('1-AI出图', () => callQwenImage(id, prompt))
const key = await step.do('2-归档R2', () => env.R2.put(\`res/\${id}.png\`, img))
await step.do('3-更新D1', () => env.D1.prepare('UPDATE photos SET status=? WHERE id=?').bind('published', id).run())`,
        },
      ],
      pitfalls: [
        {
          wrong: '是 D2 和 D1？而且 R2 或 Containers 也能拿来当重型数据库吧？',
          right: '是 R2（对标 AWS S3）和 D1！R2 和 Containers 都绝不能当数据库；轻量用 D1，重型用外部 PG + Hyperdrive。',
        },
      ],
      interviewPoints: [
        '成本架构：Luma 用 R2 免高清图下行流量费，D1 管轻量状态与 1~64 路控流，重活交给 Containers / Workflows。',
        '防重自愈：原图指纹算幂等键防重；落盘严格先存 R2 再改 D1，配合租约巡检先查 R2，崩溃恢复绝不重复扣模型费。',
      ],
    },
    {
      id: '2026-12-25-worker-queue-bullmq-kafka',
      date: '2026-12-25',
      timeLabel: '14:12',
      title: '后台架构：Worker + 队列（BullMQ vs Kafka vs Redis）',
      domain: '后端与并发',
      tags: ['Worker', 'BullMQ', 'Kafka', 'Redis', '削峰填谷'],
      oneLiner: '超过 2 秒、易失败或要削峰的重活全丢给「队列 + Worker」；小中任务 BullMQ 蹭 Redis（0 新机器），海量/一鱼多吃/回放才上 Kafka。',
      analogy: '奶茶店：API 收银员 0.1 秒打小票挂队列，后台 Worker 厨师撕票慢慢做；BullMQ = 同城跑腿，Kafka = 全国货运高铁 + 7 天录像带。',
      sections: [
        {
          heading: '核心边界一眼分清',
          points: [
            '队列 + Worker 4 大收益：接口 0.1s 秒回不超时、削峰限流防打爆上游、崩溃不丢+自动重试、独立扩容故障隔离。',
            '为何用 BullMQ 不用裸 Redis：BullMQ 只是 npm 包（0 新机器），帮你封装心跳防宕机丢单、退避重试、ZSet 定时与 Lua 原子防抢重。',
            '何时必上 Kafka：每秒几十万海量不爆内存（写硬盘）+ 多部门一鱼多吃广播 + 留底 7~30 天倒带重放 + 同订单分区保序。',
            '上了 Kafka 仍需 Redis：Kafka 是单向传送带，干不了 1ms 随机查缓存、验证码过期、限流与分布式锁。',
          ],
        },
      ],
      tables: [
        {
          title: '存储与队列 4 大组件对比',
          headers: ['组件', '介质', '需新服务器', '擅长场景'],
          rows: [
            ['PostgreSQL', '硬盘', '需要', '复杂 SQL、强事务核心总账'],
            ['Redis', '内存', '需要（轻）', '1ms 缓存、限流、锁、托 BullMQ'],
            ['BullMQ', '寄生 Redis', '不需要', '简历解析/通知/定时等精细派单'],
            ['Kafka', '顺序硬盘', '至少 3 台集群', '海量埋点、核心交易广播、重放'],
          ],
        },
      ],
      interviewPoints: [
        '解耦：API Server 只做低延迟接单挂队列，独立 Worker 消费重活，实现不超时、削峰、容错与故障隔离。',
        '选型：简历解析需要重试、并发控流与单任务进度，BullMQ 复用现成 Redis 零额外运维；海量日志流与多系统回放再上 Kafka。',
      ],
    },
    {
      id: '2026-12-25-redis-cache-lock-gateway-monorepo',
      date: '2026-12-25',
      timeLabel: '15:09 · 17:49',
      title: 'Redis 缓存/分布式锁、后端网关、Monorepo 复用与 FSD 纠偏',
      domain: '后端与并发',
      tags: ['Cache-Aside', '分布式锁', '后端网关', 'Monorepo', 'FSD纠偏'],
      oneLiner: '无状态（API/Worker）随便多开，有状态（PG/Redis）逻辑唯一中心 + 物理主从备胎；Server/Worker/Workflows 共用 @app/* 底层代码。',
      analogy: 'Redis 缓存 = 办公桌便利贴（改库就撕旧纸条）；分布式锁 = 公共厕所带 10 秒闹钟的门锁。',
      sections: [
        {
          heading: '核心机制',
          points: [
            'Cache-Aside 缓存更新：先改 PG 主库，成功后再删除 Redis 旧缓存 + TTL 兜底，内存满按 LRU 淘汰。',
            '分布式锁 2 考点：设 EX 过期防宕机死锁；解锁先核对随机号防超时后误删别人的锁（与消息队列无关）。',
            '后端网关 5 职责：统一路由反向代理（隐藏 OSS）、负载均衡与平滑升级、HTTPS/鉴权、限流防刷、访问日志。',
            '定时任务放 Worker：多台 API Server 跑 node-cron 会重复触发；放 BullMQ+Redis 唯一中心保证仅执行 1 次。',
            'Monorepo 复用：核心逻辑全放 @app/* 共享包，Server / Worker / Workflows 是 3 个平级薄壳触发入口。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'Server、Worker 和 Workflows 共用底层，这应该就是 FSD 架构吧？',
          right: 'FSD 是前端 src/ 6 层目录规范（app→pages→widgets→features→entities→shared，只能上引下、同层禁串门）；后端叫领域包/三层架构。',
        },
      ],
      interviewPoints: [
        '架构口诀：无状态水平扩缩容，有状态逻辑单中心加物理主从高可用；网关统一管路由、负载、HTTPS 与限流。',
        '代码组织：核心业务沉淀在 @app/* 共享包，API Server、Worker 与 Workflows 平级复用代码但运行时物理隔离。',
      ],
    },
    {
      id: '2026-12-25-rag-agent-mastra-workers',
      date: '2026-12-25',
      timeLabel: '16:06',
      title: 'RAG 6 步、Agent 高频考点与 Mastra 落地 Workers',
      domain: 'AI 与 Agent',
      tags: ['RAG', 'Qdrant', 'pgvector', 'MCP', 'Mastra', 'HITL'],
      oneLiner: '确定性流程代码写死，语义决策交 AI，高风险写操作加 HITL 刹车；RAG 用 Qdrant 或 PG+pgvector（不用 MySQL）。',
      sections: [
        {
          heading: 'RAG 与 Agent 工程核心',
          points: [
            'RAG 6 步：解析清洗 → 智能切片打标 → Embedding → 存 Qdrant/pgvector → 混合检索+Rerank → 引用 Citations 作答。',
            'Function Calling vs MCP：FC 是模型吐 JSON 调函数；MCP 是统一工具的 Type-C 标准（抽协议无关 Tool Runtime 同时供 MCP/CLI）。',
            '防失控与评测：maxSteps 防死循环、Zod 校验入参、两阶段 ChangeSet+HITL 防误操作、50~200 条 Golden Set + LLM-as-a-Judge + OTel。',
            '提速省钱 4 招：全程流式 + 大小模型/端侧分层路由 + Promise.all 并行 + 幂等缓存。',
          ],
        },
        {
          heading: 'Mastra 落地 Cloudflare Workers 3 坑',
          points: [
            '为何能跑 Workers：大模型在外部 GPU，Mastra 仅做轻量 JS 调度，等 API 返回的 I/O 不算 Worker CPU。',
            '坑 1（包体超限）：把 Mastra、Better Auth、LiveKit 拆成 3 个独立 Worker 模块按需加载 + 摘要校验。',
            '坑 2（无本地盘）：状态存 D1/R2，开 nodejs_compat 兼容 Node API。',
            '坑 3（长流程超时）：短决策放 Worker，跨分钟重流程交给 Cloudflare Workflows（Mastra 自带 Suspend/Resume 挂起等人确认）。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'RAG 知识库不能用 PostgreSQL，应该用 MySQL 吧？',
          right: '刚好相反！首选 Qdrant 或 PostgreSQL + pgvector（兼顾 SQL 业务过滤与向量搜索），基本不用 MySQL。',
        },
      ],
      interviewPoints: [
        'Agent 原则：能代码写死绝不让模型猜，高风险写操作强制 HITL 人工确认；工具层做协议无关 Runtime 对外暴露 MCP 与 CLI。',
        'Mastra 选型：全栈 TS+Zod 强类型、Suspend/Resume 挂起恢复和原生 MCP，在 Workers 上通过 3 模块拆包、nodejs_compat 和 Workflows 避坑。',
      ],
    },
    {
      id: '2026-12-25-better-auth-ai-interview',
      date: '2026-12-25',
      timeLabel: '16:41',
      title: '源码实证：ai-interview 的 Better Auth 登录鉴权',
      domain: '后端与并发',
      tags: ['Better Auth', 'Hono', 'OAuth', 'RBAC', 'Electron'],
      oneLiner: 'Better Auth 1.7 + Drizzle/PG + Cookie Session（7d/5m 刷新）+ Hono 两层中间件 + 前后端共享权限定义。',
      sections: [
        {
          heading: '4 层鉴权架构',
          points: [
            'Session 策略：Cookie 会话，expiresIn 7 天，updateAge 调为 5 分钟以保证“最近活跃”时间准确。',
            '登录渠道：飞书 OAuth（genericOAuth 双应用）、Google OAuth、邮箱密码（禁公开注册，由 OAuth 建号或管理员设密）。',
            'Hono 双中间件：betterAuthMiddleware 解析 Cookie 注入上下文；authMiddleware 拦截未登录直接返 401。',
            '多工作区权限与桌面端：organization/admin 插件支持动态自定义角色，Web 复用 @app/shared/permissions 本地鉴权；Electron 用受控 BrowserWindow 共享 Cookie 回调。',
          ],
        },
      ],
      interviewPoints: [
        '方案：Better Auth + Drizzle/PG 管 Cookie 会话（7 天有效、5 分钟活跃刷新），支持飞书/Google OAuth 与关闭注册的密码登录。',
        '落地：Hono 双中间件做 401 拦截，前后端共享一份 RBAC 权限表，Electron 通过受控 BrowserWindow 共享 Cookie 完成 OAuth。',
      ],
    },
  ],
}
