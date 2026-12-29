import type { InterviewEntry } from './types'

export const recentProjectEntries: InterviewEntry[] = [
  {
    id: 'proj-citegauge',
    date: '2026-11-13',
    period: '2026-11',
    module: 'projects-ai',
    subCategory: 'AI 原生全栈 · GEO 监测',
    priority: '加分',
    title: '引迹 CiteGauge（中文 GEO 品牌引用监测平台）',
    tldr: '面向豆包、DeepSeek、千问等中文大模型的 GEO 监测平台，盯紧“AI 回答里提没提我品牌、引用了谁的链接、竞品份额占多少”。',
    source: '工作区实战 · Ai实战/citegauge',
    tags: ['Cloudflare Workers', 'PostgreSQL', 'GEO 监测', '证据可追溯', '版本快照'],
    points: [
      '业务闭环：支持批量 1–20 题监测、主题标签、7/30/90 天等长前期对比、独立问题矩阵与竞品提及份额统计。',
      '证据可追溯：所有结论都挂在真实回答摘录与去重后的引用域名上，支持最近 30 天 JSON 证据导出（上限 10000 条带截断标记）。',
      '防覆盖设计：编辑监测配置会保存为新版本，绝不覆盖历史统计；归档恢复默认不自动开启每日采样防烧钱。',
      '工程验证：基于 Cloudflare Workers + PostgreSQL（UTC 半开时间窗对齐），34 项真实数据库闭环测试与桌面/390px 移动端全流程验收通过。',
    ],
    spokenAnswer:
      'CiteGauge 是我做的中文 GEO 监测工具，解决“品牌在豆包、DeepSeek、千问里到底有没有被推荐、引用了谁的信源”这个问题。底层跑在 Cloudflare Workers + PostgreSQL 上，核心难点是数据口径严谨——我们用 UTC 半开时间窗做 7/30/90 天同比，改配置只生新版本不覆盖老统计，每条得分都能点开看到原始回答摘录和引用域名，不是黑盒乱打分。',
    followUps: [
      {
        q: '为什么编辑配置要存新版本，而不是直接改原记录？',
        a: '因为监测题词或竞品名单一变，前后统计口径就断了。存新版本能让历史趋势图永远对得上当时的口径，归档恢复时也不默认跑定时采样，避免误触发 API 扣费。',
      },
    ],
  },
  {
    id: 'proj-hot-spot',
    date: '2026-10-16',
    period: '2026-10',
    module: 'projects-ai',
    subCategory: '热点社区 · 采集与媒体自愈',
    priority: '高频',
    title: '「在场」Hot-Spot（热点事件社区与多源采集引擎）',
    tldr: '以“事件”为一级对象的热点社区（时间线/内容/现场/讨论/关键问题五层），核心攻克多渠道异步采集、媒体 COS 转存自愈与共享队列防旧进程抢消费。',
    source: '工作区实战 · Ai实战/hot-spot',
    tags: ['事件社区', 'Go Worker', 'COS 转存', '队列协议隔离', 'AI 采集 Agent'],
    points: [
      '业务架构：C 端涵盖热点频道、正在发生、实时热榜、爆料与事件详情；B 端涵盖审核池、去重规则、事件合并、检索源与权限管理。',
      '采集容错：按渠道分步 Checkpoint 入库（微博事件先入库再抓下游候选），单条失败独立记账不拖垮整批，只重试暂时性错误，已成功渠道不重跑。',
      '媒体转存自愈：抖音等外部媒体容易防盗链失效，Go media_worker 启动与每分钟补扫待转存帖合并回写 COS，每帖最多 3 次防死循环，显式修复了 COS SDK 不继承全局代理导致的超时坑。',
      '防旧进程污染队列：迁移加 worker_protocol=1 校验，未声明新协议的旧 Go 进程禁止把任务从 queued 抢成 running，本地开发默认关闭后台消费者防抢测环境队列。',
    ],
    spokenAnswer:
      '「在场」是一个按热点事件聚合的社区，前端做事件五层时间线，后端核心硬骨头是“多源采集+媒体转存稳定性”。以前一批采集挂一条就全崩，或者抖音外链几小时就过期，还遇到过旧测试进程偷抢共享队列任务。我们改成了分渠道 Checkpoint 入库、只重试瞬时故障、Go 后台定时把媒体转存到 COS，并用数据库协议版本 worker_protocol=1 直接拦住老进程抢任务，采集稳定性立刻稳住。',
    followUps: [
      {
        q: 'AI 采集 Agent 输出缺字段或者漏步骤怎么兜底？',
        a: '公共 agent-execution 层会检测结构化输出是否缺失，缺步骤就沿用已有证据和预算自动续跑一次，取消信号贯穿全链路，同时强制原文引用还原（比如作者声明原文保留不交给模型乱改写）。',
      },
    ],
  },
  {
    id: 'proj-funhub',
    date: '2026-09-25',
    period: '2026/03 - 至今',
    module: 'projects-ai',
    subCategory: '明峰科技核心 · 短剧视频与 SDK',
    priority: '必考',
    title: 'FunHub（多站点短剧视频平台与 @funhub/platform SDK）',
    tldr: '多品牌多语种短剧平台 + 可插拔前端 SDK 生态，一套平台物料撑起 26 个业务页，硬核攻克 H5 竖屏短剧流、HLS 卡帧自愈、SW 三桶缓存与 4 线程加密剧照解密。',
    source: '明峰科技 · 简历核心项目一（FunHub 版）',
    tags: ['Next.js 16', 'xgplayer HLS', 'Service Worker', 'Web Worker 池', 'tsdown SDK', '低代码物料'],
    points: [
      '丝滑竖屏短剧流：基于 Pointer Events 手写锁轴跟手滑动（10% 屏高翻页阈值 + 防回弹 + 长按 2x 倍速），50 集分组选集与 preview/正式双轨切换，按 seriesId 保活防切集串号。',
      'HLS 播控自愈与变现：全局单例 VideoManager 互斥播放；攻克 H5 画面卡死（fps_stuck）——解码帧 1000ms 无推进自动重建播放器并按最近渲染帧 renderedMediaTime 续播防瞬移；非会员试看提前 0.35s 钳制防边界死锁 loading，支持贴片与进度阈值盲点广告。',
      '秒开与离线缓存自愈：processM3u8 预热 + 80 条 LRU 内存池（30s TTL）；Service Worker 拆 segment（Cache-First 200MB）/ m3u8（Network-First）/ image（SWR）三桶，配额超 80% 自动缩到 60%，遇 QuotaExceededError 自动清理重试。',
      '4 线程加密解密 + 多 CDN 竞速：加密封面（AES-128-ECB / AES-256-CBC）进 4 线程 Web Worker 池并行解，异常 Worker 自动销毁重建，IndexedDB（300ms 超时兜底）存 ArrayBuffer；发 Range: bytes=0-0 并发探测首字节，收到头即中断选出最快 CDN。',
      '平台化 SDK 提速：pnpm + Turborepo 拆路由薄壳与 @funhub/platform（28+ 子路径、37 个 Zod 强约束双模低代码物料），tsdown build:fast 开发态跳过 dts + 三进程并行 watch，冷启动快 30–60s，增量 1–3s。',
    ],
    spokenAnswer:
      'FunHub 是我们在明峰科技做的多品牌短剧平台，最大挑战是 H5 做竖屏百集短剧既要像原生抖音一样丝滑，又要多站点快速换皮复用。我们在架构上拆成“路由薄壳 + @funhub/platform SDK + 37 个 SSR/CSR 双模低代码物料”；体验上啃了三块硬骨头：一是 xgplayer 监测解码帧卡死自动重建并用渲染帧精准续播，二是 processM3u8 预热配 SW 三桶缓存和配额自愈，三是 4 线程 Web Worker 池解加密剧照加 Range 首字节并发选最快 CDN。',
    followUps: [
      {
        q: '非会员试看为什么要提前 0.35 秒钳制（clamp）？',
        a: '因为 HLS 切片最后零点几秒经常卡在缓冲边界导致播放器死循环转圈 loading，提前 0.35 秒温柔截断并自动退出全屏弹付费弹窗，体验最稳。',
      },
      {
        q: '多 CDN 探测为什么用 Range: bytes=0-0？',
        a: '只请求第 1 个字节几乎零流量，收到响应头拿到延迟立刻 abort 取消其余线路，毫秒级锁定当前网络最优的 CDN 节点。',
      },
    ],
  },
  {
    id: 'proj-ai-pm',
    date: '2026-09-24',
    period: '2026/03 - 至今',
    module: 'projects-ai',
    subCategory: '明峰科技核心 · 多人协同与 Agent',
    priority: '必考',
    title: 'AI PM / 极光 PM（多人协同文档 + 多维表格 + MCP/CLI 生态）',
    tldr: '企业级 AI 研发项目管理平台（独立站/iframe 双运行时），核心攻克 Yjs+Go CAS 零幻影保存协同文档、多维表格 SSE 多路复用、权限单事实源与 Coding Agent MCP/CLI 闭环。',
    source: '明峰科技 · 简历核心项目二（Ai实战/PM & pm-github）',
    tags: ['React 19', 'Rsbuild v2', 'Tiptap + Yjs', 'Go CAS', 'SSE 多路复用', 'MCP/CLI', 'Access Catalog'],
    points: [
      '协同文档杜绝“幻影保存”：Go 签发 AES-256-GCM 短期票据连 Hocuspocus；设 debounce: 0 + 文档串行锁 + 每次 update 复验权限 + Go CAS 版本号原子落库；前端只认服务端 durable_commit 状态向量才亮“已保存”，报错立即卸载脏 Y.Doc 重载权威快照。',
      '多维表格 SSE 多路复用：HTTP/1.1 同域名最多 6 条长连接，切 10 个 Sheet 各连一条直接堵死整站。外层保活单条 SSE 多路复用通道，切表只发轻量订阅切换，连接开销直降 80%+ 且顶栏无闪烁。',
      '独立站 / MicroApp iframe 双运行时：嵌入态自动隐去冗余外壳，严禁 URL 拼 Token，走 origin 白名单 postMessage 握手接管会话，并做双向路由同步保证刷新与分享链接直达。',
      'Coding Agent 安全护栏（MCP + @rc-pm/pm-cli + Skill）：业务抽成协议无关 Tool Runtime 同时供 MCP 和 CLI；终端走 OAuth 2.1 S256 PKCE + 二维码登录，凭证进 OS 系统钥匙串；写操作走 ChangeSet 两阶段（prepare 预览 -> confirm 提交）。',
      '权限单事实源 + 极致包体积门禁：contracts/access/catalog.json 统一定义页面/视图/按钮/路由/MCP 权限，CI 自动生成 Go/TS 常量，后端写路径默认 Fail-Closed；Rsbuild v2 细拆包，工作台轻壳 24KB、首屏预算严控 185KB，加悬停预热路由与 120ms 统一骨架屏。',
    ],
    spokenAnswer:
      'AI PM 是我们自研的企业级研发协作平台，最能体现工程深度的是四件事：第一，Tiptap+Yjs 多人文档我们彻底干掉了“幻影保存”，Hocuspocus 零防抖加逐次鉴权再走 Go CAS 落库，前端只认服务端 durable_commit 回执，失败就丢掉脏副本重载；第二，多维表格用统一 SSE 多路复用绕开浏览器 6 连接上限；第三，所有权限收口到 catalog.json 单事实源，后端写接口默认 Fail-Closed；第四，给 AI 写的 MCP 和 CLI 必须走系统钥匙串存凭证、写操作两阶段预览确认，防 AI 把项目库改乱。',
    followUps: [
      {
        q: '为什么要对 Yjs 每次 update 复验权限，握手时验一次不够吗？',
        a: '不够！如果员工中午被踢出项目，但他早上打开的 WebSocket 还没断，不逐次复验权限他下午还能继续往文档里写脏数据。',
      },
      {
        q: 'FSD 分层和包体积门禁怎么推下去不招团队反感？',
        a: '不靠人肉 CR 挑刺，写成毫秒级的自动化红绿灯（oxlint + @shadcn/lint + 静态越界单测 + 185KB 体积预算），配合 AI Rules 让 AI 写完自己修绿灯，团队反而省了返工扯皮。',
      },
    ],
  },
  {
    id: 'proj-ai-interview',
    date: '2026-09-05',
    period: '2026/03 - 至今',
    module: 'projects-ai',
    subCategory: '明峰科技核心 · AI 语音面试与桌面端',
    priority: '必考',
    title: 'AI Hiring Copilot（AI 语音面试 + Electron 录音 + 招聘智能体）',
    tldr: '全链路 AI 招聘工作台（Bun+Turborepo Monorepo，1800+ commits），打通双模低延迟 LiveKit 语音面试、Electron 本地优先防丢录音、语义去重与可追溯招聘 Copilot。',
    source: '明峰科技 · 简历核心项目一（Ai实战/ai-interview）',
    tags: ['Bun Monorepo', 'TanStack Start', 'Hono RPC', 'LiveKit WebRTC', 'Electron 39', 'Mastra', 'Qdrant'],
    points: [
      '端到端类型安全 RPC：TanStack Start 挂载 Hono API，用 hc<AppType> + Zod 封装 rpcFetch，保持标准 REST 路径又享编译期入参/出参/错误码强校验，且前后端可独立部署。',
      '双模低延迟语音面试 + 断线公平恢复：LiveKit WebRTC（UDP 抗队头阻塞）支撑双模链路（DashScope 流式 STT→LLM→MiniMax 流式 TTS，或 Qwen Realtime 端到端语音）；自研 interview-timer 断线自动停表给宽限期，后台按题持久化状态机，电脑死机重进无缝续聊。',
      'Echo 桌面端本地优先录音（Electron 39 + oRPC + SQLite）：ffmpeg-static 切片先写 .tmp 再原子 rename 落盘并记 SQLite，拔电源最多丢几秒；网络恢复分片断点续传，会后跑说话人分离与纪要生成。',
      '招聘 Copilot 防幻觉防越权：基于 Vercel AI SDK + Mastra + Streamdown；评价强制绑定可点击原文引用（Citations）；任何修改动作只出变更提案卡片（HITL），HR 点确认才落库；每次评估锁不可变 JD 快照。',
      '简历两层漏斗去重：先算字节 Content Hash 毫秒级拦完全重投（省 OCR/LLM 费），再进 BullMQ 异步解析后丢 Qdrant 向量库做语义查重，前端双栏同步滚动对比弹窗交由 HR 决断。',
    ],
    spokenAnswer:
      'AI Hiring Copilot 是我们用 Bun Monorepo 做的全链路 AI 招聘系统。里面最硬核的是两条线：一条是 AI 语音面试，我们用 LiveKit WebRTC 加流式串联/端到端双模语音把首字延迟压下来，并自研了断线停表宽限期和按题状态机恢复，保证弱网不作废面试；另一条是 Electron 桌面录音客户端，坚持“本地优先”——按切片写临时文件再原子重命名入本地 SQLite，断网崩溃都不丢录音，网好再分片续传。B 端智能体则用原文引用防幻觉、人类二次确认卡片防乱改库。',
    followUps: [
      {
        q: '为什么选 Hono RPC 而不是 tRPC 或 OpenAPI？',
        a: 'OpenAPI 维护 YAML 和生成代码太重；tRPC 是私有 RPC 协议不方便给 Python Voice Agent 或第三方调用。Hono RPC 写的是标准 REST，加 Zod 校验导一个纯类型 AppType，前后端零联调损耗还能独立扩缩容。',
      },
      {
        q: '邮件通知如果线上发错人群怎么紧急止损？',
        a: '真实踩过/做过演练：我们在 Server 和 Worker 之间用共享受众策略做熔断——Server 拒发新任务、Worker 把队列里的候选人邮件直接进死信标记 paused，旧接口直接返 503，但内部 HR 通知不受影响，恢复后不重放历史脏队列。',
      },
    ],
  },
  {
    id: 'proj-luma-camera',
    date: '2026-08-30',
    period: '2026/03 - 至今',
    module: 'projects-ai',
    subCategory: '明峰科技核心 · 移动暗房与边缘全栈',
    priority: '必考',
    title: 'Luma 相机（RN 0.83 + Skia/WASM 移动暗房 + Cloudflare 边缘全栈）',
    tldr: 'iOS/Android AI 摄影与暗房 App，靠 VisionCamera+Nitro 零桥接取景、Skia GPU 调色、WASM 光学显影、端侧 ONNX 死守 2000ms SLA，以及 R2 归档先行杜绝 AI 出图重复扣费。',
    source: '明峰科技 · 简历核心项目三（Luma Studio）',
    tags: ['RN 0.83 / Expo 55', 'Skia GPU', 'WASM 光学', 'ONNX 端侧 AI', 'LiveKit 语音修图', 'Cloudflare R2/D1'],
    points: [
      '绕开老 RN 桥接卡顿：VisionCamera 5 + Worklets + Nitro Modules 基于 C++ JSI 传大图内存引用不拷贝，高帧率跑实时波形/峰值对焦；曲线/HSL/液化全交给 Skia GPU Shader 60fps 渲染；LibRaw/Lensfun/UltraHDR/LCMS 等专业库编成 WASM 跨端复用。',
      '端云智能分流死守 2000ms SLA：找人/抠主体/小目标纹理消除/OCR 全部在手机本地用 ONNX Runtime + MediaPipe 算完（0 云端费、几百毫秒出图）；只有大面积重绘/换天气/改字才路由云端大模型，CI 串行基准超 2000ms 红灯阻断。',
      '防重扣费 + 崩溃自愈闭环（高分必讲）：用“原图指纹 + 策略版本”算幂等键，同图同参直接复用成片；Cloudflare Worker 调完付费模型先存 R2 归档再原子写 D1 状态，配合租约续期——万一进程半路崩了，巡检发现 R2 已有图直接补发状态，绝不二次调付费模型。',
      '极速直传与全双工语音修图：客户端带 Accept: image/* 直连归档拿原图并验 Content-Length/ETag 省去 Base64 中转；LiveKit 全双工语音一次选 8 张图支持自然插话打断与旁话过滤。',
    ],
    spokenAnswer:
      'Luma 相机是 React Native 0.83 做的专业 AI 摄影暗房。大家觉得 RN 做图形会卡，我们的解法是重计算彻底绕开老 JS Bridge——相机取景靠 Nitro+Worklets 零拷贝、调色靠 Skia GPU、RAW 显影靠 WASM。AI 修图坚持“本机优先”：抠图擦路人全在端侧 ONNX 算，守住 2000ms 体验底线；必须上云的复杂重绘，用“幂等键复用 + R2 先归档再原子发版 + 租约崩溃巡检”，哪怕服务器画完图瞬间断电也不会让公司白扣两次模型费。',
    followUps: [
      {
        q: '为什么把图片归档放在 Cloudflare R2 而不是传统对象存储？',
        a: '修图类 App 下行看图流量巨大，R2 免出口流量费直接省大钱；再配合 Accept: image/* 直取二进制流，不经 API 服务器转 Base64，省带宽又降延迟。',
      },
    ],
  },
  {
    id: 'proj-platform-infra',
    date: '2026-08-18',
    period: '2026-04 ~ 2026-08',
    module: 'projects-ai',
    subCategory: '工作区底座 · 认证 / 监控 / CI-CD / 协作',
    priority: '高频',
    title: '全栈工程底座矩阵（One-2-All / Unified Auth SDK / Deploy Gateway / Monitoring）',
    tldr: '沉淀多条产品线复用的基础设施：黑盒统一认证 SDK、飞书直连 Jenkins 发布网关、轻量前端监控（含 Session Replay + AI 诊断）与 Vue/Go 微服务工作台。',
    source: '工作区实战 · Ai实战 & new-jiguangjuzhen',
    tags: ['Unified Auth SDK', 'Better Auth', 'Deploy Gateway', 'Frontend Monitoring', 'One-2-All'],
    points: [
      'Unified Auth SDK（@rc-tool/unified-auth-sdk）：纯黑盒托管身份服务 + 薄客户端 SDK，只管账号/OAuth（飞书/Google/GitHub）/Session，不侵入业务权限表；配套 unified-auth CLI 的 init / db migrate（幂等自省建表不破坏存量）/ doctor 三件套。',
      'Deploy Gateway（飞书 → Jenkins 发布网关）：Next.js 16 + PostgreSQL，打通飞书消息触发、构建审批与流水线状态回传，彻底告别研发手动翻 Jenkins 页面点构建。',
      'Monitoring Platform（自研前端监控）：Web/H5 SDK 自动抓 JS/Promise/资源异常，做错误聚合、Session Replay 回放、AI 根因分析与飞书告警，快速定位线上白屏与报错。',
      'One-2-All（Vue 3 + Go 微服务 Monorepo）：拆出 user-service、platform-ops、doc-collab、integration-hub 与统一网关，支撑团队级 GitLab CI/CD 事件流与研发协同（1890+ commits）。',
    ],
    spokenAnswer:
      '除了核心业务产品，我还主导把多条业务线共用的底座抽成了标准化轮子：比如基于 Better Auth 的黑盒统一认证 SDK，只管身份不耦合业务权限，配了幂等迁移 CLI；用 Next.js+PG 做了飞书直连 Jenkins 的发布网关；还搭了带 Session Replay 和 AI 报错诊断的轻量前端监控。这样每起一个新产品线，登录、监控、发布两天就能接完。',
  },
  {
    id: 'proj-ai-tools-ecosystem',
    date: '2026-07-27',
    period: '2026-04 ~ 2026-07',
    module: 'projects-ai',
    subCategory: '工作区实战 · AI Agent 流水线与工具',
    priority: '加分',
    title: 'AI 应用实验矩阵（创作兵工厂 / AI 机器人 / API 中转站 / 抖音 AI 增长）',
    tldr: '围绕 AI 内容生产与效率闭环沉淀的一组实战工具：多阶段可控漫剧流水线、飞书私域汇总机器人、Cloudflare AI 中转站与抖音创作发布中台。',
    source: '工作区实战 · Ai实战（anime-armory / ai-robot / ai-transfer-station / douyin-ai-growth）',
    tags: ['Workflow Skills', 'nanobot / MCP', 'FFmpeg', 'Cloudflare 中转', 'Next.js + Prisma'],
    points: [
      '创作兵工厂（anime-armory / ai-playlet）：把“点子→剧本→角色设定→分镜→配音对齐→FFmpeg 合成”拆成 6 阶段可控流水线，每步留人工审稿/重生成检查点，桌面版用 SQLite + Electron 任务取代易冲突的 Markdown 状态文件。',
      'AI Robot（飞书私域摘要 Bot）：基于 Python + nanobot + MCP + SQLite WAL，按日期持久化团队主动投喂的飞书消息，按主题/时间窗自动输出周报级摘要（59 项单测全过）。',
      'AI Transfer Station & 抖音 AI 增长中台：基于 Cloudflare + Sub2API 搭建轻量模型中转站；用 Next.js 16 + Prisma + PostgreSQL 跑通抖音账号授权、AI 文案创作、内容日历与定时发布回收闭环。',
    ],
    spokenAnswer:
      '我平时会用真实痛点去验证 AI 工程新范式，比如做漫剧生产线验证“多阶段可回退工作流”比“一句 Prompt 端到端黑盒”靠谱得多；做飞书私域机器人用 MCP + SQLite WAL 沉淀团队周报；也搭过 Cloudflare 模型中转站和抖音内容日历中台。这些实验里踩稳的模式，后面都直接反哺进了公司主力产品。',
  },
]
