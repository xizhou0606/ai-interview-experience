import type { ReviewDay } from './types'

export const reviewDay20261225: ReviewDay = {
  date: '2026-12-25',
  weekday: '周五',
  theme: 'Cloudflare 边缘全栈、消息队列 + Worker + Redis + Kafka、RAG/Agent/Mastra 与 Better Auth 鉴权',
  summary:
    '这一天是后端系统地基全面打通的关键一天：先拆透 Cloudflare 五兄弟与 Luma 防重崩溃自愈，再通过“奶茶店模型”与“便利贴/厕所锁”彻底理清 Worker、队列、BullMQ、Redis、Kafka 和后端网关的关系，随后系统梳理 RAG、Agent 10 大高频题、Mastra 落地 Workers 的 3 个真坑以及 ai-interview 的 Better Auth 鉴权实证。',
  topics: [
    {
      id: '2026-12-25-cloudflare-luma-recovery',
      date: '2026-12-25',
      timeLabel: '12:12 – 13:20 · 17:36 – 17:48',
      title: 'Cloudflare 边缘全栈五兄弟 & Luma AI 出图防重、崩溃自愈闭环',
      domain: '后端与并发',
      tags: ['Cloudflare R2', 'Cloudflare D1', 'Containers', 'Workflows', 'Hyperdrive', '崩溃自愈'],
      oneLiner:
        'Workers（传菜员）+ Containers（重型集装箱后厨）+ D1（轻便边缘 SQLite 账本）+ R2（零下行流量费照片保险柜）+ Workflows（会打游戏存档的 TS 流水线）；Luma 靠「幂等键 + 先存 R2 再改 D1 + 租约续期巡检」做到绝不重复调付费大模型。',
      analogy:
        '把 Cloudflare 当成一家现代化餐厅：Workers 是毫秒响应的前台传菜员，Containers 是装 Python/Go/FFmpeg 灶具的后厨，D1 是前台小账本，R2 是免流量费的超大云盘保险柜，Workflows 是每做完一步自动存档的流水线总监。',
      sections: [
        {
          heading: '1. Luma AI 付费出图的「防重 + 崩溃自愈 + 极速直传」三段闭环',
          points: [
            '防重与控流：用「原图上传指纹 + 修图策略版本」算出唯一幂等键，同图同参或超时重试直接字节级复用成片，一分钱不多花；高并发用 D1 待派发队列做 1~64 路并发控流，防止把上游模型打爆。',
            '崩溃自愈（顺序生死攸关！）：模型画完后，第一步先把成片死死存进 R2 保险柜归档，第二步再去 D1 原子更新版本号为「已发布」（绝不能先改 D1，否则中途停电用户会刷出空图/裂图）。任务运行时定时给 D1 租约续期；万一进程半路崩了，租约过期后巡检任务接管，先去 R2 瞄一眼——发现图其实早已存好、只是没来得及改 D1，就直接补发状态，绝不傻傻重调一遍付费大模型！',
            '极速出图展示：客户端带 Accept: image/* 直接从 R2 拿原始图片二进制流（不走 API 转 Base64/JSON 中转，且 R2 零下行出口流量费！），拿到后校验 Content-Length 和 ETag 防图片下残。',
          ],
        },
        {
          heading: '2. Cloudflare Workflows（step.do）与 step / tool / Cron 区分',
          points: [
            'Cloudflare Workflows 不是拖拉拽画板，就是清爽的 TypeScript 代码：把每一步包进 await step.do("步骤名", ...)，每完成一步云端自动存档；第 2 步网络抖动报错时只单独重试第 2 步，绝不重跑前面昂贵的 AI 生图；还支持 await step.sleep("等待3天", "3 days") 零 CPU 费休眠等待。',
            'step vs tool vs Cron：底层都在 Worker 运行时跑代码，区别在于指挥权和存档——AI tool 由大模型决定调不调；Workflow step 由程序员写死顺序且每步自动存档；Cron 只是到点按下启动键的闹钟（短活触发普通 Worker，多步重活触发 Workflows）。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'Cloudflare Workflows 核心写法（每一步 step.do 自动持久化存档）',
          language: 'ts',
          code: `export class AiPhotoWorkflow extends WorkflowEntrypoint {
  async run(event, step) {
    const { imageId, prompt } = event.payload

    // 第 1 步：调昂贵 AI 画图（完成后自动存档，绝不重复扣费）
    const imageBytes = await step.do('1-调用AI出图', async () => {
      return await callQwenImage(imageId, prompt)
    })

    // 第 2 步：先归档到 R2（若此处抖动失败，只重试第 2 步，不重跑第 1 步！）
    const r2Key = await step.do('2-归档到R2', async () => {
      await this.env.R2.put(\`results/\${imageId}.png\`, imageBytes)
      return \`results/\${imageId}.png\`
    })

    // 第 3 步：原子更新 D1 发布状态
    await step.do('3-更新D1状态', async () => {
      await this.env.D1.prepare(
        \`UPDATE photos SET status = 'published', r2_key = ? WHERE id = ?\`
      ).bind(r2Key, imageId).run()
    })
  }
}`,
        },
      ],
      tables: [
        {
          title: 'Cloudflare 五兄弟 + 外部重型库选型对照',
          headers: ['组件', '本质定位', '适用边界 / 绝对禁忌'],
          rows: [
            ['Workers', '边缘无服务器函数', '毫秒级路由/鉴权/轻量 AI 调度；无本地硬盘、有包体积限制'],
            ['Containers', '边缘 Docker 容器', '跑 Go/Python/FFmpeg 等重依赖；易重启销毁，绝对不能当数据库'],
            ['D1', '无服务器边缘 SQLite', '单库 10GB、免连接池，适合轻量元数据、幂等键、任务队列'],
            ['R2', '免出口费对象存储', '存图片/视频/PDF 大文件；不支持 SQL 条件查与事务，不能当数据库'],
            ['Workflows', '持久化多步骤编排', '替代单步队列跑跨分钟昂贵流水线，支持 step.do 断点续跑与 step.sleep'],
            ['外部 PG + Hyperdrive', '重型关系库 + 边缘加速器', '复杂多表联查与 TB 级企业数据放外部 PG（Neon/RDS），Workers 走 Hyperdrive 复用连接池'],
          ],
        },
      ],
      pitfalls: [
        {
          wrong: '简历里的是 D2 和 D1？而且 R2 或 Containers 也能拿来当重型数据库吧？',
          right: '是 R2（不是 D2，名字对标 AWS S3 往前挪一位）和 D1！R2 只能按路径存整份文件、不能 SQL 条件查或局部改字段，Containers 随时销毁重启——俩都绝对不能当数据库！轻量用 D1，重型用外部 PostgreSQL + Hyperdrive。',
        },
      ],
      interviewAnswer:
        'Luma 面向 C 端且高清图下行流量大，我们采用 Cloudflare 边缘全栈：R2 存图免出口流量费，D1 管轻量状态账本与 1~64 路控流队列，重型依赖交给 Containers，多步骤昂贵流程交给带自动存档的 Workflows。付费出图严格执行「幂等键防重 + 先归档 R2 再原子改 D1 + 租约续期巡检」，崩溃恢复时先查 R2 成片是否已落盘，避免重复调用付费大模型；客户端再直连 R2 取原始流并校验 Content-Length/ETag，兼顾极速体验与极致成本控制。',
    },
    {
      id: '2026-12-25-worker-queue-bullmq-kafka',
      date: '2026-12-25',
      timeLabel: '14:12 – 15:05',
      title: '后台架构：Worker + 队列（BullMQ vs Kafka vs Redis）与服务器部署',
      domain: '后端与并发',
      tags: ['Worker', 'BullMQ', 'Kafka', 'Redis', '削峰填谷', '异步解耦'],
      oneLiner:
        '凡是超过 2 秒、易失败、要削峰或常驻音视频的重活都必须剥离给后台 Worker；用「收银员（API）打小票 → 小票架（队列）→ 厨师（Worker）」解耦，中小项目 BullMQ 蹭现成 Redis（0 新服务器），海量/一鱼多吃/倒带重放才上 Kafka。',
      analogy:
        '瑞幸奶茶店模型：前台收银员（API Server）0.1 秒接单打印 50 张小票挂上小票架（队列），后厨师傅（Worker）匀速撕票干活；BullMQ 像同城跑腿小票架，Kafka 像全国货运高铁大动脉 + 电视台 7 天录像带。',
      sections: [
        {
          heading: '1. 先破案：简历里几种 Worker 的区别',
          points: [
            '后端后台打工人（Queue Worker / Voice Worker）：不对外开 HTTP 端口，专门从队列领重活（批量简历解析、Qwen OCR、AI 评估、定时拉邮箱、常驻 LiveKit 语音房）。',
            'Cloudflare Workers：Cloudflare 家的无服务器后端产品名，跑轻量边缘 API。',
            '端侧 Web Worker / RN Worklets：把重计算移出 UI 主线程，防止页面或相机取景掉帧。',
          ],
        },
        {
          heading: '2. 为什么必须「队列 + Worker」？为什么不拿裸 Redis 手搓队列？',
          points: [
            '队列 + Worker 一口气解 4 大痛点：① 接口不超时（0.1 秒秒回）；② 削峰限流防打爆内存与上游 AI 限流；③ Worker 崩了小票还在队列里不丢，且失败自动重试；④ 方便独立横向扩容与故障隔离（Worker 飙满 CPU 不拖死 API）。',
            'BullMQ vs 裸 Redis：裸 Redis 列表只是“木板和钉子”，Worker 刚取出任务就断电任务直接蒸发！BullMQ 是装在 Node/Bun 里的代码包（0 额外服务器），内置心跳巡检防宕机丢单、指数退避重试、ZSet 延迟/定时任务、并发控流与 Lua 原子防抢重。',
          ],
        },
        {
          heading: '3. 什么时候必须上 Kafka？用了 Kafka 还需要 Redis 吗？',
          points: [
            '必须上 Kafka 的 4 大铁场景：① 海量数据（每秒几十万埋点/日志，Redis 内存会爆，Kafka 顺序写大硬盘）；② 一鱼多吃多部门广播（如支付成功 1000 元，账务/风控/分润/音箱/大屏/数仓 6 个系统各自独立消费）；③ 留底 7~30 天随时拨回 Offset 倒带重放；④ 同订单号按 Partition 分区严格保序。',
            '用了 Kafka 照样 100% 需要 Redis：Kafka 是单向运货传送带，没法 1 毫秒随机查字典（用户权限缓存、验证码倒计时、接口限流、分布式锁），所以大厂永远是「Redis 挡前门快查 + PG 守核心总账 + Kafka 做广播大动脉」三件套并肩作战。',
          ],
        },
      ],
      tables: [
        {
          title: 'PostgreSQL / Redis / BullMQ / Kafka 角色与服务器部署对照',
          headers: ['工具', '介质', '需单独服务器吗', '核心饭碗', '致命短板'],
          rows: [
            ['PostgreSQL', '硬盘', '需要（云数据库）', '复杂 SQL、强事务核心总账', '高并发直接打库扛不住'],
            ['Redis', '内存', '需要（轻量云服务）', '1ms 缓存、限流、分布式锁、顺手托 BullMQ', '内存贵容量小、不做复杂 SQL'],
            ['BullMQ', '寄生 Redis', '完全不需要（npm 包）', '精细任务派单（重试/延迟/进度/并发控流）', '受 Redis 内存限制、消费完即清'],
            ['Kafka', '顺序硬盘', '需要（生产最少 3 台集群）', '百万级吞吐、一鱼多吃广播、留底倒带重放', '架构沉重、运维贵，不适合轻量任务队列'],
          ],
        },
      ],
      interviewAnswer:
        '我们把“接单”和“干活”彻底解耦：API Server 毫秒级接请求把任务挂进队列，后台独立部署的 Worker 按并发上限消费，实现接口不超时、削峰限流、故障隔离与独立扩容。简历解析选 BullMQ 而不是 Kafka，一是业务属于精细异步任务调度（需要退避重试、定时拉取、单任务进度和并发控流），不是百万级日志流或一鱼多吃回放；二是 BullMQ 本身不引入新服务器，直接复用现成 Redis 和 TypeScript 生态，零额外集群运维成本。',
    },
    {
      id: '2026-12-25-redis-cache-lock-gateway-monorepo',
      date: '2026-12-25',
      timeLabel: '15:09 – 15:55 · 17:49 – 17:52',
      title: 'Redis 缓存/分布式锁全流程、后端网关全景图、Monorepo 复用与 FSD 纠偏',
      domain: '后端与并发',
      tags: ['Redis缓存', 'Cache-Aside', '分布式锁', '后端网关', 'Monorepo', 'FSD纠偏'],
      oneLiner:
        'Redis 本质是一块「内存里超级快、单线程、带倒计时的公共黑板」，往里写什么决定它是缓存、队列还是锁；后端遵循「无状态随便多开、有状态逻辑唯一中心 + 物理主从备胎」，Server/Worker/Workflows 共用 @app/* 底层代码。',
      sections: [
        {
          heading: '1. Redis 缓存（便利贴模型）与 Cache-Aside 策略',
          points: [
            '存什么：反复被查、少改、算得慢或用完即弃的轻量小数据（用户权限缓存、验证码 5 分钟过期、二维码登录态、限流计数、分布式锁、排行榜、BullMQ 几百字节小票）；绝不塞几十 MB 图片/PDF。',
            '数据更新怎么防旧缓存（Cache-Aside 旁路缓存）：修改数据时，先更新 PostgreSQL 主库，成功后再直接把 Redis 旧便利贴撕掉（删除，不直接覆盖防并发乱套）；所有缓存必设 TTL 兜底，内存满按 LRU 淘汰最久未读项。',
          ],
        },
        {
          heading: '2. Redis 分布式锁完整 4 步（公共厕所锁模型）与 2 个灵魂追问',
          points: [
            '分布式锁跟消息队列毫无关系！它就是往公共内存黑板写一行带倒计时的键值对 lock:张三提现 = 机器A_随机号，靠 Redis 单线程“单窗口原子执行”保证同一毫秒 2 台机器只有 1 台抢到。',
            '灵魂追问 ① 为什么必须设 10 秒过期时间（EX 10）？——防机器 A 刚锁门就断电死机，门一辈子锁死（死锁）。',
            '灵魂追问 ② 为什么解锁前必须核对随机号？——防机器 A 卡顿 12 秒，第 10 秒锁自动过期已被机器 B 抢走，机器 A 出来不看门牌直接删锁会把机器 B 曝光（误删别人的锁）。',
          ],
        },
        {
          heading: '3. 后端全景部署口诀、网关五大职责与 Monorepo 代码复用',
          points: [
            '后端网关（Nginx / Gateway）= 公司大楼唯一正大门：管 5 件大事——① 统一门面路由转发/反向代理（隐藏内部 OSS 地址）；② 负载均衡与踢掉坏机器、流量切换平滑升级；③ HTTPS 证书与统一入口鉴权；④ 限流防黑客刷爆；⑤ 统一访问日志。',
            '部署黄金口诀：无状态（API Server / Worker）随便水平多开；有状态（PG / Redis / Kafka）代码眼里永远是逻辑唯一中心，物理上靠云主从备胎/集群秒级切换保高可用。',
            '定时任务为何放 Worker 而不放 API Server：多台 API Server 跑本地 node-cron 会同时触发发 N 份重复周报；放 BullMQ + Redis 唯一中心到点只发 1 张小票，保证仅 1 台 Worker 执行。',
            'Monorepo 代码复用：核心业务逻辑、Drizzle 表结构、AI/飞书调用全沉淀在 @app/* 共享包，API Server、Worker、Cloudflare Workflows 是三个平级薄壳入口，100% 共用底层代码。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'Server、Worker 和 Workflows 共用底层代码，它们应该都是 FSD 架构吧？',
          right: '千万别混！FSD（Feature-Sliced Design）是【前端】代码目录的 6 层规范（app → pages → widgets → features → entities → shared，只能上层引下层、同层禁串门）；后端叫三层架构或 Monorepo 领域包复用（@app/*）。',
        },
      ],
      interviewAnswer:
        '我们的后端遵循“无状态水平扩展、有状态逻辑统一中心加物理高可用”原则：最外层 Nginx/网关统一做路由、负载均衡、HTTPS 和限流；核心领域逻辑沉淀在 Monorepo 的 @app/* 共享包，API Server、Worker 和 Workflows 作为三个平级薄壳入口 100% 复用代码，同时物理隔离部署避免重任务拖垮在线接口。Redis 则按需承担 Cache-Aside 旁路缓存（先改 PG 再删缓存加 TTL）、原子分布式锁（带过期与身份校验防死锁误删）以及 BullMQ 任务与分布式定时调度。',
    },
    {
      id: '2026-12-25-rag-agent-mastra-workers',
      date: '2026-12-25',
      timeLabel: '16:06 – 17:32',
      title: 'RAG 知识库 6 步、Agent 高频 10 题与 Mastra 落地 Cloudflare Workers',
      domain: 'AI 与 Agent',
      tags: ['RAG', 'Qdrant', 'pgvector', 'Agent工作流', 'MCP', 'Mastra', 'HITL'],
      oneLiner:
        '企业级 Agent 的行业共识是「确定性流程用代码写死，语义理解/决策交给 AI，高风险操作加 HITL 人工刹车」；RAG 首选 Qdrant 或 PG + pgvector（不用 MySQL）；Mastra 是 TS 全栈 Agent 框架，跑在 Workers 需过体积拆包、nodejs_compat 和长流程转 Workflows 三道关。',
      sections: [
        {
          heading: '1. RAG 知识库选型纠偏 & 6 步全流程',
          points: [
            '⚠️ 核心纠偏：RAG 查的是语义相似度（向量距离），不是字面 LIKE 匹配！数据库首选专用向量库（Qdrant / Milvus）或 PostgreSQL + pgvector 插件（一库兼顾业务过滤与向量搜索），基本不用 MySQL。',
            '6 步流程：① 文档解析清洗（保表格去噪声）→ ② 智能切片打标签（按结构切+重叠+元数据）→ ③ Embedding 向量化 → ④ 存 Qdrant / pgvector → ⑤ 在线混合检索（向量+关键词）+ Rerank 精排挑 Top 3~5 → ⑥ 强约束 Prompt 开卷作答并附 Citations 来源引用。',
          ],
        },
        {
          heading: '2. Agent 工程核心面试高频考点精要',
          points: [
            'LLM vs Workflow vs Agent：优先用最简单的！流程确定坚决用 Workflow，开放任务才用 Agent，最佳形态是「大框架 Workflow 兜底 + 局部节点 Agent 发挥」。',
            'Function Calling vs MCP：Function Calling 是模型吐 JSON 调函数的能力；MCP 是统一工具接入的「Type-C 万能标准」。实战做法是抽「协议无关 Tool Runtime」，外层同时包 MCP Server 与 CLI，一份能力通吃自家 Agent 和外部 Coding Agent。',
            '防死循环与防误操作：设最大步数上限（maxSteps）、工具入参 Zod 强校验、高风险写操作强制 HITL 人工确认（prepare → confirm 两阶段 ChangeSet）+ Fail-Closed 权限门禁。',
            'Evals 评估体系：收集 50~200 条真实病例 Golden Set，跑代码硬指标（Zod/工具命中）+ LLM-as-a-Judge 阅卷 + 业务指标（延迟/Token/采纳率）+ OpenTelemetry 线上观测。',
            '提速省钱 4 招：全程流式（SSE/Streamdown）+ 大小模型与端侧分层路由 + Promise.all 并行 I/O + 幂等键缓存复用。',
          ],
        },
        {
          heading: '3. Mastra 亮点 & 跑进 Cloudflare Workers 的 3 个真坑',
          points: [
            'Mastra vs Vercel AI SDK：AI SDK 是调大模型的万能电话机；Mastra 兼容 AI SDK 并补齐了纯 TS+Zod 强类型 Workflow、Suspend/Resume 挂起等人确认恢复（天生契合 HITL）、@mastra/pg 持久化记忆、原生 MCP 和 OTel 观测。',
            '为何能跑在 Workers：大模型推理在外部 GPU，Mastra 只做轻量 JS 调度与 fetch，等待模型返回的 I/O 时间不计入 Worker CPU 预算！',
            '落地 3 个真坑：① 包体积限重（像行李箱限 10kg）→ 把 Mastra、Better Auth、LiveKit 拆成 3 个独立 Worker 模块按需加载并做 JS/WASM 摘要校验；② 无本地硬盘 + Node 兼容 → 状态存 D1/R2 并开 nodejs_compat（电源转换插头）；③ 超长流程易超时 → 短平快决策放 Worker，跨分钟多步骤重流程交给 Cloudflare Workflows。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'RAG 知识库应该不能用 PostgreSQL，要用 MySQL 吧？',
          right: '刚好完全相反！PostgreSQL 凭借官方级 pgvector 插件是中小项目 RAG 的大热门（还能一条 SQL 联合业务条件过滤），与专用向量库 Qdrant 同属第一梯队；MySQL 原生缺乏成熟向量检索生态，业内几乎不用它直接做 RAG 向量检索。',
        },
      ],
      interviewAnswer:
        '我们做生产级 Agent 的核心理念是用软件工程把大模型关进可靠笼子里：确定性流程走 Workflow，语义节点交给 AI，高风险写操作走两阶段 ChangeSet 和 HITL 人工确认；工具层抽成协议无关 Tool Runtime 同时对外暴露 MCP Server 和 CLI。技术栈上因为全栈是 TypeScript，我们选了纯 TS+Zod 的 Mastra（自带 Suspend/Resume、持久化记忆和原生 MCP），在 Cloudflare Workers 部署时通过拆 3 个独立模块控体积加摘要校验、开 nodejs_compat 配合 D1/R2、并将长流程下沉到 Workflows 来避开边缘运行时限制。',
    },
    {
      id: '2026-12-25-better-auth-ai-interview',
      date: '2026-12-25',
      timeLabel: '16:41 – 16:43',
      title: '源码实证：ai-interview 的 Better Auth 登录鉴权与多工作区权限体系',
      domain: '后端与并发',
      tags: ['Better Auth', 'Hono', 'OAuth', 'RBAC', 'Electron', 'ai-interview'],
      oneLiner:
        'ai-interview 统一采用 Better Auth (^1.7.2) + Drizzle/PostgreSQL + Cookie Session（7 天过期 / 5 分钟刷新活跃），通过 Hono 两层中间件鉴权，前后端共享同一份 @app/shared/permissions 权限定义。',
      sections: [
        {
          heading: '1. 服务端配置与多渠道登录（apps/server/src/lib/server/auth.ts）',
          points: [
            '存储与 Session：drizzleAdapter(db, { provider: "pg", schema }) 持久化用户、会话、账号、组织和角色表；基于 Cookie 会话，expiresIn 7 天，updateAge 调为 5 分钟（平衡 DB 写频与“最近活跃”时间新鲜度）；生产开启 trustedProxyHeaders 和 useSecureCookies。',
            '登录方式：飞书 OAuth（genericOAuth 插件接入 feishu 与 feishu-jiguang-hr 两应用，自定义 v2 getToken/getUserInfo）、Google OAuth、邮箱+密码（disableSignUp: true 关闭公开注册，仅 OAuth 自动建号或管理员设密）。',
            '启用插件：admin()（用户封禁等管理）、genericOAuth()（飞书）、organization()（多工作区与动态角色权限 dynamicAccessControl + organizationHooks 服务端硬约束）。',
          ],
        },
        {
          heading: '2. Hono API 鉴权中间件与 Web / Electron 双端接入',
          points: [
            '两层中间件：betterAuthMiddleware 调用 auth.api.getSession 解析请求头 Cookie 注入 user/session 到 Hono context；authMiddleware 拦截未登录直接返 401 Unauthorized；trustedOrigins 复用给 CORS 支持 Web 与桌面端带凭证跨域。',
            'Web 端：better-auth/react 接入 adminClient、inferAdditionalFields、organizationClient，直接复用 @app/shared/permissions 里的 ac/roles 在浏览器同步本地校验权限（不发额外网络请求）。',
            'Electron 桌面端：关闭默认 redirect 插件（disableDefaultFetchPlugins: true），通过受控 BrowserWindow 共享 Cookie 完成飞书 OAuth 回调后回跳 Hash 路由。',
          ],
        },
      ],
      interviewAnswer:
        'ai-interview 统一采用 Better Auth 1.7 + Drizzle/PostgreSQL 管理登录和组织权限：支持飞书自定义 OAuth、Google OAuth 以及关闭公开注册的邮箱密码登录；Session 走 Cookie，有效期 7 天且活跃刷新间隔压到 5 分钟以保证在线活跃度准确。服务端在 Hono 里用两层中间件注入会话并做 401 拦截，前后端共享 @app/shared/permissions 同一份 ac/roles 支持内置角色和动态自定义角色，Electron 桌面端则通过受控 BrowserWindow 共享 Cookie 无缝完成 OAuth 登录。',
    },
  ],
}
