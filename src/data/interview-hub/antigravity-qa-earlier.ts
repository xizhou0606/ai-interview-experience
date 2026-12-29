import type { InterviewEntry } from './types'

export const antigravityQaEarlier: InterviewEntry[] = [
  {
    id: 'ag-20261226-onnx-skia-tensorrt',
    date: '2026-12-26',
    side: '前端',
    channel: '反重力问答',
    topicGroup: 'Luma 相机 · 端侧 AI 与 GPU 渲染',
    priority: '必考',
    title: 'Luma 相机里 ONNX 和 Skia 怎么配合？ONNX 本身是模型吗？TensorRT 是啥？有更好方案吗？',
    tldr: 'ONNX 不是模型，而是跨框架统一格式标准（类似视频的 MP4），ONNX Runtime 是装在手机里的播放器；Luma 里 **ONNX/MediaPipe 负责“看懂图（抠人/分割）”**，**Skia 负责“GPU 实时画图（调色/画笔/液化）”**。',
    source: '反重力提问 · 2026-12-26 13:44 ~ 14:12（连续 10 问汇总）',
    tags: ['ONNX Runtime', 'Skia GPU', 'TensorRT', '端侧推理', 'Luma 相机'],
    points: [
      '彻底搞清 ONNX：算法团队用 PyTorch / TensorFlow 训好模型，但手机不能把几 GB 的 PyTorch 塞进 App；于是导出成通用的 **`.onnx` 标准化模型文件**，手机端集成 **ONNX Runtime** 这个轻量化引擎去加载推理，一次导出同时跑 iOS、Android、Web 和服务端，既统一协议又好维护，是目前跨端部署小模型的绝对主流。',
      'Luma 相机里 ONNX 与 Skia 的接力配合：① 用户在照片上涂一笔擦路人 → **ONNX Runtime / MediaPipe** 本地算图，几百毫秒输出“哪些像素是路人”的精确蒙版（Mask）；② 拿到蒙版后，**`@shopify/react-native-skia`** 直接调手机 GPU Shader 做实时调色曲线、八色 HSL、液化变形、羽化合成渲染，保证手指拖滑块 60fps 丝滑不掉帧。',
      '顺带搞懂 TensorRT（服务端高并发加速）：TensorRT 是英伟达专为自家显卡打造的推理编译器/加速引擎（通过算子层融合、FP16/INT8 量化把吞吐拉高几倍）；它不仅能吃 ONNX，也支持 PyTorch (Torch-TensorRT) 和专用 LLM 引擎，只是工程里最常见的桥梁是 PyTorch → 导出 ONNX → TensorRT 编译成显卡引擎。',
      '在 Luma 里还有没有更好的方案？如果是纯单平台原生开发，iOS 直接上 CoreML + Metal、Android 上 NNAPI/Vulkan 极致性能最好；但在 **React Native 跨端**前提下，最成熟的提速方案是给 ONNX Runtime 开启平台硬件代理（iOS 走 CoreML Delegate、Android 走 NNAPI/GPU Delegate）+ Skia GPU 渲染，兼顾一套代码和 2000ms 内响应。',
    ],
    spokenAnswer:
      'ONNX 本身不是算法模型，而是一套跨框架的模型标准协议，就像视频里的 MP4，ONNX Runtime 就是装在手机上的播放器。在 Luma 相机里它和 Skia 分工很明确：ONNX 负责“看懂画面”，在手机芯片本地跑人物分割和主体抠图，不花云端算力钱；Skia 负责“GPU 实时画图”，把调色曲线、液化和蒙版合成 60 帧渲染出来。RN 跨端场景下，ONNX Runtime 挂 CoreML/NNAPI 硬件加速配合 Skia 就是最稳的主流方案。',
  },
  {
    id: 'ag-20261226-kafka-rabbitmq-cluster',
    date: '2026-12-26',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '分布式消息 · Kafka / RabbitMQ / 幂等',
    priority: '必考',
    title: 'Kafka 集群为什么必须多台、有状态怎么不乱、3 台挂 2 台怎么办？RabbitMQ 要 Redis 吗？幂等是啥？',
    tldr: 'Kafka 靠“分区分摊读写 + Leader/Follower 副本同步”做到高吞吐又不乱；3 台集群最多容忍挂 1 台（多数派 Quorum），真挂 2 台未同步直接报错打回，靠上游**幂等重试**恢复不丢不重。',
    source: '反重力提问 · 2026-12-26 14:25 ~ 14:39（连续 8 问汇总）',
    tags: ['Kafka 集群', 'RabbitMQ', 'Partition/ISR', 'Quorum 脑裂', '幂等性'],
    points: [
      'RabbitMQ 要不要 Redis？单机还是多台？RabbitMQ 是独立消息中间件，**完全不需要 Redis**；小项目可以单台跑，生产高可用一般也是 3 台组成 Quorum（仲裁）队列集群。',
      '为什么 Kafka 通常多台部署，且有状态不会乱？Kafka 设计目标就是海量吞吐 + 零单点故障：① 把一个 Topic 切成多个 **Partition（分区）** 分散在不同机器上并行扛读写；② 每个分区选 1 个 **Leader** 负责对外读写，其余机器当 **Follower** 实时拉取复制（在同步名单 ISR 里）；所有写入只认 Leader 顺序追加，绝不会两台乱写打架；Leader 挂了秒切 ISR 里的 Follower 顶上。',
      '3 台机器正好同时挂 2 台且数据没同步完怎么办？分布式系统有铁律“过半数才有效（3 台必须至少活 2 台才能防脑裂）”。同时挂 2 台时，配了强一致 `acks=all` + `min.insync.replicas=2` 的 Kafka 会直接**拒绝写入并报错给生产者**——就像你猜的那样：没写成功直接标失败，绝不假装成功，等机器修好后上游重试发送，下游靠**幂等**安全消费！',
      '幂等（Idempotency）一句大白话：同一个请求不管执行 1 次还是因为网络超时重试执行 10 次，最终产生的结果完全一模一样（比如凭唯一订单号/上传指纹查重，绝不扣两次钱、绝不生两份重复订单）。',
    ],
    spokenAnswer:
      'Kafka 集群多台部署且有状态不乱，全靠分区和主从副本机制：读写只找分区 Leader，Follower 同步备份，一台挂了立刻切副本顶上。3 台集群按多数派原则最多容忍挂 1 台，万一真同时挂 2 台，生产开了 `acks=all` 会直接拒写报错，不会悄悄丢数据，等恢复后靠上游重发加下游唯一幂等键就能做到不丢也不重。',
  },
  {
    id: 'ag-20261226-docker-container-k8s',
    date: '2026-12-26',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '容器化 · Docker 与多机网络',
    priority: '高频',
    title: 'Docker 容器是不是就是“服务器多开端口”？多容器怎么配 IP？什么时候上 K8s？',
    tldr: '容器远不止多开端口，而是把进程、文件目录、依赖环境和网络全隔离的轻量沙盒；同一台机器可跑多个容器各自暴露端口，跨多台机器配 Kafka/微服务且要自动拉起扩缩容时才上 K8s。',
    source: '反重力提问 · 2026-12-26 14:41 ~ 14:48（连续 4 问汇总）',
    tags: ['Docker 容器', 'Namespace 隔离', '端口映射', 'Docker Compose vs K8s'],
    points: [
      '容器 vs 多开端口：如果只在同一台机器直接多开端口跑服务，A 服务升级 Node 22 可能把 B 服务的 Node 18 搞崩，文件目录也互相污染。Docker 用 Linux Namespace 和 Cgroups 给每个服务包了一个独立“集装箱”，有自己的文件系统、依赖库、内网 IP 和 CPU/内存配额，对外通过 `-p 宿主机端口:容器端口` 暴露，一个容器里也可监听多个端口。',
      'Kafka 3 个容器怎么配 IP：如果是开发测试跑在 1 台机器的 Docker Compose 里，靠 Docker 虚拟网桥用服务名（`kafka-1:9092`）互通；真生产高可用一定是部署在 **3 台不同物理/云服务器**上（否则 1 台宿主机断电全灭），通过各自宿主机内网 IP + `KAFKA_ADVERTISED_LISTENERS` 互相发现通信。',
      '什么时候上 K8s？1~3 台机器、几个服务用 Docker Compose 足够轻快；当机器涨到多台、微服务十几个、需要自动跨机调度、健康检查秒自愈、零停机滚动发版和按流量自动弹缩容时，就该上 K8s。',
    ],
    spokenAnswer:
      '容器不只是多开端口，它相当于在一台服务器上用系统级隔离切出多个独立集装箱，各自管自己的运行环境、依赖和资源上限，再按需映射宿主机端口。小规模几台机用 Docker Compose 最省心，但像 Kafka 生产集群必须分散在多台物理机上防单机宕机，微服务一多需要跨机调度、自愈和自动扩缩容时再上 K8s。',
  },
  {
    id: 'ag-20261225-ai-interview-auth',
    date: '2026-12-25',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '项目源码 · 登录鉴权与多租户权限',
    priority: '必考',
    title: '`ai-interview` 项目是用什么管理登录鉴权与多工作区权限的？',
    tldr: '统一采用 **Better Auth (`^1.7.2`) + Drizzle ORM (PostgreSQL) + Hono 中间件**，支持飞书/Google/受控邮箱登录与动态多工作区 RBAC，且前后端共享同一份权限定义实现前端零请求同步判权。',
    source: '反重力提问 · 2026-12-25 16:41',
    tags: ['Better Auth', 'Drizzle PG', 'Hono 中间件', '多工作区 RBAC', 'Electron 鉴权'],
    points: [
      '服务端会话与持久层：`drizzleAdapter(db, { provider: "pg" })` 把 user / session / account / organization / role 全存进 PostgreSQL；Cookie 会话 7 天有效、每 5 分钟活跃续期，生产强制开 `trustedProxyHeaders` 与 `useSecureCookies`。',
      '多渠道登录收敛：通过 `genericOAuth` 接飞书双应用 + `socialProviders.google` + 邮箱密码（关闭公开注册 `disableSignUp: true`，只允许 OAuth 自动建号或管理员开通）。',
      'Hono 鉴权双中间件：`betterAuthMiddleware` 从请求头解出 `user` 和 `session` 挂上 Hono context，`authMiddleware` 拦截未登录请求直返 `401`。',
      '前后端同源权限 + 桌面端打通：把 `ac` 和 `roles` 抽在 `@app/shared/permissions`，Web 端 `organizationClient` 本地同步校验按钮权限（零网络往返）；Electron 端关掉默认跳转插件，开受控 `BrowserWindow` 共享同源 Cookie 完成 OAuth 回调。',
    ],
    spokenAnswer:
      'ai-interview 的鉴权全套走 Better Auth 加 Drizzle 存 PostgreSQL，挂在 Hono 中间件里拦截。登录支持飞书 OAuth、Google 和关掉公开注册的受控邮箱密码；多租户用 Better Auth 的 organization 插件配动态角色控制，并且把权限规则抽成共享包给前端同步判权省掉多余接口，Electron 桌面端则通过受控弹窗共享 Cookie 走通 OAuth。',
  },
  {
    id: 'ag-20261225-worker-gateway-monorepo',
    date: '2026-12-25',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '后端全景 · 网关 / Server / Worker / Monorepo',
    priority: '必考',
    title: 'API 网关、API Server、Worker（含定时任务）怎么分工？Worker 和 Workflows 是共用 Server 底层代码吗？',
    tldr: '网关是门口保安前台，Server 接在线接口秒回，Worker 专跑队列耗时活和定时闹钟；**核心架构真相**：Server、Worker、Workflows 只是 3 个触发外壳，全部共用 `@app/*` 公共核心业务代码，绝不写三遍！',
    source: '反重力提问 · 2026-12-25 14:12 ~ 17:52（连续 9 问汇总）',
    tags: ['API 网关', 'API Server', 'Worker', 'Cron 定时任务', 'Monorepo 代码复用'],
    points: [
      '一张全景图看懂各角色：① **API 网关（Nginx / Cloudflare / Envoy）**：唯一入口大门，管 HTTPS 卸载、路由分发、统一鉴权、限流防刷、日志；② **API Server**：处理用户在线请求，快进快出；③ **MQ 队列 + Redis**：共享中间件（逻辑上一套集群），管缓存和任务排队；④ **Worker**：不对外开 HTTP 端口，专门在后台盯队列领耗时任务（解析简历/发邮件/AI 出图）和跑定时任务（Cron 日报/租约巡检），可按压力横向开多个 Worker 进程。',
      'Worker 单独部署机器吗？独立进程/独立容器运行（既可以和 Server 跑在同台机不同容器，流量大也可以拆到单独高配机器），防止重计算把在线接口 CPU 拖垮。',
      '最关键的代码复用（为什么上 Monorepo）：数据库读写（Drizzle）、传 R2、调 AI 模型、权限与 Zod 规则**只写 1 份放在公共领域包（`@app/*`）**；Server 收到 HTTP 调它、Worker 领到队列消息或闹钟响了调它、Cloudflare Workflows 跑步骤也调它——改一处规则三端同步生效！',
    ],
    spokenAnswer:
      '后端几个组件分工特别直白：网关站大门口管转发、鉴权和限流；API Server 接在线请求保证毫秒级返回；耗时重活和定时任务全丢给不对外暴露的 Worker 后台消化，扛不住就横向多开几个 Worker 实例。代码组织上我们绝不复制粘贴，而是用 Monorepo 把数据库、R2、AI 调用这些核心逻辑收在公共包里，Server、Worker 和 Workflows 只是三个不同的触发外壳，全共用同一套底座代码。',
    code: {
      title: 'Monorepo 三外壳共用一套核心代码',
      snippet: `┌──────────────────────────────────────────┐
│     @app/* 公共核心业务包（只写 1 份）     │
│  DB(Drizzle) · R2 存储 · AI 模型 · Zod 规则│
└──────┬───────────────┬──────────────┬────┘
       ▼               ▼              ▼
  API Server        Worker        Workflows
 (在线 HTTP 秒回) (队列消费/Cron) (多步骤持久化)`,
    },
  },
  {
    id: 'ag-20261225-redis-cache-lock-bullmq',
    date: '2026-12-25',
    side: '后端',
    channel: '反重力问答',
    topicGroup: 'Redis 核心用途与 BullMQ',
    priority: '必考',
    title: 'Redis 一般缓存什么、能存多久？分布式锁跟队列有啥关系？既然 Redis 能做队列为啥还要 BullMQ？',
    tldr: 'Redis 是高速内存键值库，存热点读缓存、登录态/验证码、限流计数和分布式锁（一般都设 TTL 过期）；分布式锁管互斥、队列管异步；用 BullMQ 而不是裸 Redis 是为了免手写重试、延迟、死信和防丢任务。',
    source: '反重力提问 · 2026-12-25 14:45 ~ 15:40（连续 6 问汇总）',
    tags: ['Redis 缓存', 'TTL', '分布式锁', 'BullMQ 价值'],
    points: [
      'Redis 常见 4 类数据与生命周期：① **热点读缓存**（商品详情、配置字典，TTL 几分钟到几小时，查不到回源 DB 再回填）；② **临时会话与验证码**（短信码 5 分钟、Session 7 天，到期自动清）；③ **原子计数器**（接口限流、点赞数）；④ **分布式锁**（极小 key，TTL 5~30 秒，防多台服务器同时改同一资源）。注意：Redis 是内存型缓存，不拿它当永久主库查几年前的历史明细。',
      '分布式锁 vs 队列的关系：完全两码事！队列解决“活太多/太慢，先排队让后台慢慢干”；分布式锁解决“3 台机器同时来改同一笔钱，必须互斥只放 1 台进去”，只不过它俩在 Node 全栈里碰巧经常共用同一个 Redis 实例。',
      '为什么不直接用 Redis `LPUSH/RPOP` 手写队列而要用 BullMQ？裸写队列一遇 Worker 进程中途崩溃任务就永久丢了；BullMQ 帮你写好了全套原子 Lua 脚本——**崩溃自动回队、指数退避重试、定时延迟任务、死信队列、并发度限制和可视化监控面板**。',
    ],
    spokenAnswer:
      'Redis 在后端主要干四件事：挡高频热点读、存验证码/Session 这类带 TTL 的临时状态、做原子限流计数、以及做分布式锁防多实例并发冲突。分布式锁管的是互斥，队列管的是异步，两者目的不同。我们用 BullMQ 而不是裸调 Redis List，是因为 BullMQ 用原子 Lua 脚本把失败退避重试、崩溃补救、延迟队列和死信兜底全封装稳了，省得自己踩丢消息的坑。',
  },
  {
    id: 'ag-20261225-bullmq-vs-kafka',
    date: '2026-12-25',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '中间件选型 · BullMQ vs Kafka',
    priority: '高频',
    title: 'BullMQ 和 Kafka 有什么区别？什么时候真需要上 Kafka？用了 Kafka 还要 Redis 吗？',
    tldr: 'BullMQ = 轻量级任务排队工单系统（基于 Redis，最适合常规异步任务）；Kafka = 工业级超高吞吐事件流管道（磁盘顺序写，海量日志/多下游独立订阅回溯）；用了 Kafka 依然常配 Redis，一个管流、一个管缓存。',
    source: '反重力提问 · 2026-12-25 14:43 ~ 15:00（连续 5 问汇总）',
    tags: ['BullMQ', 'Kafka', '消息选型', 'Redis 配合'],
    points: [
      'BullMQ 最强场景（中小到中大型业务 90% 需求）：解析 500 份简历、异步发邮件通知、调 AI 生成报告、定时任务。部署极简（复用已有 Redis），单任务状态查询、重试和延迟任务开箱即用。',
      '什么时候真需要上 Kafka（3 个典型信号）：① **吞吐极大**（每秒数万到数百万条埋点/日志/交易事件，Redis 内存根本装不下，Kafka 靠磁盘顺序写+零拷贝轻松扛住）；② **一鱼多吃（多消费者组广播）**（一条下单事件，风控、财务、推荐、数仓 4 个团队要各自独立按自己进度消费互不干扰）；③ **消息留存与回溯重放**（保留 7 天数据，下游出 Bug 修好后拨回昨天重新消费一遍）。',
      '用了 Kafka 还需要 Redis 吗？**需要！** Kafka 是顺序流管道，不能按 `user:123` 毫秒级随机点查缓存，也做不了分布式锁和验证码过期；两者职责完全不重叠。',
    ],
    spokenAnswer:
      '我选队列看场景绝不盲目上重的：常规的发邮件、简历解析、AI 异步任务直接用 Redis + BullMQ，省机器运维又自带延迟重试和任务状态追踪；只有遇到每秒几万条以上的日志埋点流、多个下游团队要各自独立消费同一份事件、或者需要留存几天支持回溯重放时，才值得上 Kafka。而且上了 Kafka 照样要配 Redis，因为 Kafka 管事件吞吐，Redis 管点查缓存和临时态。',
    table: {
      headers: ['维度', 'BullMQ (基于 Redis)', 'Kafka'],
      rows: [
        ['底层存储', 'Redis 内存（小体量极快）', '磁盘顺序追加写（TB 级海量留存）'],
        ['核心定位', '异步任务/作业队列（点对点干完即止）', '分布式事件流（发布订阅、多组独立回溯）'],
        ['运维成本', '极低（复用现成 Redis）', '较高（多台 Broker 集群 + 分区运维）'],
        ['典型场景', '简历解析、AI 出图、定时邮件', '海量埋点日志、数仓 CDC、多系统事件总线'],
      ],
    },
  },
  {
    id: 'ag-20261225-cloudflare-stack',
    date: '2026-12-25',
    side: '后端',
    channel: '反重力问答',
    topicGroup: 'Cloudflare 边缘全栈',
    priority: '必考',
    title: 'Cloudflare 全家桶拆透：D1 vs 普通 DB vs Containers、R2 能否当库、Workflows 代码长啥样、Mastra 进 Workers 的 3 个坑',
    tldr: 'D1 是边缘轻量 SQLite，大表重事务主力仍用 PG；R2 是免流量费的对象存储云盘不是数据库；Workflows 是带每步存档的持久化代码流程；Mastra 进 Workers 必须解「拆包防超 3/10MB、无本地硬盘、防超时」三坑。',
    source: '反重力提问 · 2026-12-25 13:12 ~ 17:48（连续 8 问汇总）',
    tags: ['Cloudflare Workers', 'D1', 'R2', 'Workflows', 'Containers', 'Mastra'],
    points: [
      'D1 vs 普通数据库 vs Containers：① **D1**：边缘版 SQLite，零运维、轻量便宜，适合读多写少、租约状态、派发队列和中小应用，但不适合单库超大规模高并发写入；② **普通 PG/MySQL**：核心重事务、海量关联查询与向量检索（`pgvector`）主力（Workers 可经 Hyperdrive 连接池连外部 PG）；③ **Containers**：能在边缘直接跑完整 Docker 容器，专扛 Workers 跑不了的重活（Python、FFmpeg、重型原生二进制库）。',
      'R2 能不能做数据库？**不能！** R2 对标 S3/OSS，专存图片、视频、PDF、成片原件，最大王牌是**免出口下行流量费**；它不支持 SQL 事务、索引和细粒度字段更新。',
      'Cloudflare Workflows 长啥样？就是你写的普通 TypeScript 类（继承 `WorkflowEntrypoint`），把长任务拆成一个个 `await step.do("名称", async () => ...)`。每跑完一个 step 自动把结果持久化存档——哪怕第 3 步服务器崩了或超时，重试时第 1、2 步直接读档跳过，接着第 3 步跑，绝不重复扣 AI 模型费！',
      'Mastra 塞进 Workers 的 3 个线上坑（Luma 相机实战）：① **包体积硬限**（免费 3MB / 付费 10MB 压缩后），所以我们把 Mastra、Better Auth、LiveKit 拆成 3 个独立 Worker 按需编译加载；② **无本地硬盘**：禁用本地文件缓存、改用 R2/D1/外部 PG，并开启 `nodejs_compat`；③ **CPU 耗时限制**：长链路多轮工具调用必须交给 Workflows 分步持久化执行。',
    ],
    spokenAnswer:
      'Cloudflare 边缘全栈的核心是按角色各司其职：Workers 扛全球低延迟轻逻辑，跑不了的重型 Python 或 FFmpeg 丢 Containers；D1 当边缘轻量 SQLite 存队列和状态，重业务大库依然用外部 PostgreSQL；R2 是免下行流量费的云盘专存图片成片，不当数据库用；最爽的是 Workflows，直接用 TS 写 `step.do` 分步自动存档，中途挂了断点续跑绝不二次扣付费模型。把 Mastra 放进 Workers 时记得拆独立模块控包体积，否则很容易撞 10MB 红线。',
    code: {
      title: 'Cloudflare Workflows 持久化分步代码示意',
      snippet: `export class RetouchWorkflow extends WorkflowEntrypoint {
  async run(event, step) {
    // 第 1 步：调付费 AI 出图并立刻归档 R2（成功后永久存档）
    const r2Key = await step.do('generate-and-archive-r2', async () => {
      const img = await callImageModel(event.payload)
      return await saveToR2(img)
    })
    // 第 2 步：即使此处宕机重启，第 1 步直接复用 r2Key，绝不重复扣费！
    await step.do('publish-version-in-d1', async () => {
      await markVersionPublished(event.payload.jobId, r2Key)
    })
  }
}`,
    },
  },
  {
    id: 'ag-20261225-rag-pg-agent-mastra',
    date: '2026-12-25',
    side: '后端',
    channel: '反重力问答',
    topicGroup: 'AI Agent · Mastra & 向量库选型',
    priority: '必考',
    title: 'RAG 为什么用 PG 而不是 MySQL？Agent 工作流长啥样？Mastra 亮点与 Agent 高频面试题',
    tldr: 'RAG 首选 PostgreSQL（`pgvector` 一条 SQL 联合做业务过滤 + 向量召回，MySQL 8 原生向量偏弱）；Agent = 大脑(LLM) + 记忆 + 工具 + 护栏循环；Mastra 是 TS 全栈生态最顺手的 Agent + Workflow 编排框架。',
    source: '反重力提问 · 2026-12-25 16:06 ~ 16:55（连续 5 问汇总）',
    tags: ['PG pgvector', 'AI Agent 工作流', 'Mastra', 'HITL 刹车', 'Tool Calling'],
    points: [
      '为什么 RAG 常选 PG（或 PG + Qdrant）而不是 MySQL？PostgreSQL 装个 `pgvector` 插件就能把业务关系表和 Embedding 向量存一起，一条 SQL 精准做“只搜当前租户权限内的最相似 Top 10”；规模更大时外挂 Qdrant 专用向量库做高性能 ANN 检索。',
      '市面上主流 Agent 工作流 4 大范式：① **固定 Workflow**（步骤确定、稳、可控，如文档审核→拆任务）；② **ReAct 自主循环**（思考→调 Tool→看结果→再思考，适合开放式问答）；③ **Plan-and-Execute**（先列计划再逐步执行，防跑偏）；④ **Multi-Agent + Human-in-the-loop**（拆成规划/执行/评审专职 Agent，高危写操作必须人类点确认）。',
      'Mastra 核心亮点：① 纯 TypeScript 原生，直接跟 Zod、Next.js/Hono/Vercel AI SDK 无缝打通；② 同时提供 **Agent（自由对话调工具）** 和 **Workflow（严格状态机流程）**；③ 内置 `@mastra/pg` 长期记忆、RAG、`toolChoice` 强制调工具和 OpenTelemetry 链路追踪。',
      'Agent 工程师面试必考 5 题：① 怎么防幻觉（强制原文引用 Citations + 结构化 Zod 校验）；② 怎么防 AI 乱改库（两阶段 ChangeSet / 变更提案卡片人工确认 + 权限 Fail-Closed）；③ 长对话上下文爆炸怎么治（摘要压缩 + 长期记忆检索 + 只传必要工具）；④ 工具调用报错怎么办（超时、退避重试、把可读报错喂回 LLM 自纠）；⑤ 怎么控延迟和 Token 成本（端云分流 + 简单任务小模型路由 + 流式输出）。',
    ],
    spokenAnswer:
      'AI 项目我们首选 PostgreSQL 配 pgvector 或 Qdrant，因为能一条 SQL 兼顾多租户权限过滤和向量检索。做 Agent 落生产，我习惯区分“确定性流程用 Workflow、开放式探索用 Agent”，在 TS 全栈里 Mastra 非常顺手，把记忆存 PG、工具用 Zod 强约束、高危动作走人工二次确认，再加上原文引用防幻觉和 OTel 全链路追踪，就能从玩具 Demo 变成敢让企业真用的生产系统。',
  },
  {
    id: 'ag-20261224-yjs-hocuspocus-cas',
    date: '2026-12-24',
    side: '前端',
    channel: '反重力问答',
    topicGroup: 'AI PM · 多人实时协同与防幻影保存',
    priority: '必考',
    title: 'Yjs + Hocuspocus 是什么？和 WebSocket 有啥区别？为什么要文档级串行锁 + Go CAS？',
    tldr: 'WebSocket 只是裸网络管道，Yjs 是客户端无冲突合并算法（CRDT），Hocuspocus 是专管 Yjs 房间和落库钩子的服务端；加「文档级串行锁 + Go CAS」是为了彻底杜绝并发覆盖与“页面显示已保存实际丢字”的幻影保存。',
    source: '反重力提问 · 2026-12-24 17:06 ~ 18:23（连续 5 问汇总）',
    tags: ['Yjs CRDT', 'Hocuspocus', 'WebSocket', '文档级串行锁', 'Go CAS', '幻影保存'],
    points: [
      '三者关系大白话：WebSocket 像一根裸电话线（只负责传字节，不管冲突不管存库）；**Yjs** 是两端各自安装的“数学自动合字算法（CRDT）”，断网重连也能无冲突合并；**Hocuspocus** 是建在 WebSocket 之上的协同总机房，帮你管谁进了哪篇文档、广播增量和触发存盘钩子。',
      '为什么默认 Hocuspocus 上生产会丢数据（幻影保存）？默认带防抖（如 2 秒后再存 DB），而且前端改完内存立刻显示“已保存”；如果这 2 秒里服务器重启、或者员工权限被踢写库报错，用户以为存好了关掉浏览器，字全没了！',
      '为什么要「文档级串行锁 + Go CAS」双保险？① **文档级串行锁（`debounce: 0`）**：同一个协同服务实例里，同一篇文档的落库请求按顺序排队一个一个存，绝不自己跟自己并发打架；② **Go CAS 乐观锁**：生产开了多台协同实例时，单机串行锁管不住另一台机器，必须靠 Go 后端写 PostgreSQL 时比对 `version` 版本号原子落库，防多实例并发互相覆盖。',
      '闭环最后一公里：前端绝不自己猜“已保存”，必须等 Go 落盘把 `durable_commit` 状态向量推回前端才亮绿灯；一旦写库报错，立刻卸载污染的本地 `Y.Doc`，重新拉服务端权威快照覆盖。',
    ],
    spokenAnswer:
      'WebSocket 只是裸通信管道，Yjs 是数学上无冲突合字的 CRDT 引擎，Hocuspocus 是专门托管 Yjs 房间和落库钩子的协同服务端。为了在生产彻底消灭“幻影保存”，我们做了四步闭环：Hocuspocus 设零防抖并加文档级串行锁防单机乱序、每次 update 复验权限防被踢员工继续写、落库走 Go CAS 版本比对防多实例覆盖，最后前端只认服务端推回的 `durable_commit` 回执才显示已保存，报错直接弃掉脏副本重载快照。',
  },
  {
    id: 'ag-20261224-sse-bitable-rw',
    date: '2026-12-24',
    side: '前端',
    channel: '反重力问答',
    topicGroup: 'AI PM · SSE 多路复用与表格读写分离',
    priority: '必考',
    title: 'SSE 是什么？多维表格多人协同为什么用单向 SSE 多路复用？两人同时改同一单元格怎么读写分离？',
    tldr: 'SSE 是基于普通 HTTP 的服务端单向推流；多维表格外层只保活 **1 条 SSE 复用连接**（绝不是开多条！）绕开 HTTP/1.1 浏览器 6 连接上限；表格“写走 HTTP POST/PATCH、广播更新走 SSE”，两人同改靠服务端 CAS 裁决后广播一致。',
    source: '反重力提问 · 2026-12-24 18:28 ~ 18:45（连续 4 问汇总）',
    tags: ['SSE 多路复用', 'HTTP/1.1 6 连接限制', '读写分离', '多维表格协同'],
    points: [
      '澄清核心理解：多路复用**不是**同时开多条连接，而是整个工作台只维护 **1 条长连 SSE**！在 HTTP/1.1 下，浏览器对同一域名最多只允许 6 个并发长连接，如果开 10 个 Sheet 各连一条 SSE，整站普通接口直接全卡死。复用后切 Sheet 不断开通道，只发一个轻量请求告诉后端“切关注 Sheet B”，后端从同一条 SSE 带上 `sheetId` 推增量事件，连接开销降 80%+。',
      '为什么多维表格明明要多人协同，却选单向 SSE 而不是全双工 WebSocket？因为表格属于**结构化单元格操作**，不像文档敲每个字那么高频！把架构做成**读写分离**更稳：① **写路径**走标准 HTTP PATCH/POST（天然享受现成鉴权中间件、Zod 校验、限流、幂等重试和清晰错误码）；② **读/同步路径**走 SSE 单向推流，省心轻量、天然过企业代理和防火墙且自带断线重连。',
      '两人同时改同一个单元格怎么办？张三和李四各自发 HTTP PATCH 到服务端，服务端按单元格版本/行级 CAS 乐观锁或时间戳裁决谁落库成功（冲突则提示或按策略合并），落库后立刻通过 SSE 把权威最终值广播给所有在线用户，大家画面立刻统一。',
    ],
    spokenAnswer:
      'SSE 是基于普通 HTTP 的服务端单向推流，比 WebSocket 轻量得多。多维表格我们用了“读写分离 + 单条 SSE 多路复用”：因为 HTTP/1.1 同域名只有 6 个连接配额，不能每个 Sheet 开一条流，外层只保活 1 条 SSE，切表只发轻量订阅切换。用户改单元格走标准 HTTP 接口方便鉴权、校验和 CAS 冲突裁决，服务端落库后再通过那条 SSE 把权威变更广播给所有人，既稳又省连接。',
  },
  {
    id: 'ag-20261224-luma-r2-selfheal',
    date: '2026-12-24',
    side: '后端',
    channel: '反重力问答',
    topicGroup: 'Luma 相机 · 付费出图防重与崩溃自愈',
    priority: '必考',
    title: 'AI 付费出图怎么防重复扣费？画完图服务器瞬间崩了怎么自愈？',
    tldr: '三道闭环守住钱袋子：① 幂等键（原图指纹+策略版本）直接复用成片不重算；② **R2 归档先行 + D1 原子发版 + 租约续期**，进程崩溃重启巡检发现 R2 已有图直接补发状态，绝不二次调付费模型；③ `Accept: image/*` 直取原图省 Base64 中转。',
    source: '反重力提问 · 2026-12-24 ~ 12-25 简历深挖',
    tags: ['幂等键', 'R2 归档先行', 'D1 原子发布', '租约自愈', '成本控制'],
    points: [
      '线上最肉疼的两大扣费事故：① 用户弱网连点或超时重试，同一张图调 3 次付费大模型扣 3 份钱；② 大模型已经把图画完扣了钱，结果咱自己 Worker 正好宕机没来得及写库，重启又重跑一遍双倍烧钱。',
      '防重闭环：用「原图字节上传指纹 + 修图策略版本」算唯一幂等键，同图同参直接秒回历史成片一分钱不多花；高并发下通过 Cloudflare D1 待派发队列做 1~64 路控流，防止瞬间把上游模型打爆。',
      '崩溃自愈闭环（高分必讲）：Worker 拿到大模型成片后，**第一步先立刻归档存进 R2 云盘**，第二步再原子更新 D1 版本为“已发布”；任务运行中定时给数据库租约续期。万一进程在两步之间崩了，租约过期后巡检任务扫到它，先查 R2——发现图其实已经画好存稳了，直接把 D1 状态补成“已发布”，绝不再调付费模型！',
      '极速看图：`Accept: image/*` 协商直连归档拿二进制原图并验 `Content-Length` / `ETag` 防下残，比经 API 转 Base64/JSON 快得多还省内存。',
    ],
    spokenAnswer:
      '高清 AI 生图按次计费非常贵，我给 Luma 做了“防重加崩溃自愈”双保险：入口先用原图指纹加策略版本算幂等键，手抖重试直接复用成片；调完模型后严格按“先存 R2 归档、再原子写 D1 发版”顺序走，并配任务租约续期。就算服务器画完图那一毫秒突然断电，租约超时巡检会发现 R2 里成片已经在那了，直接补发数据库状态，一分冤枉钱都不会多花。',
  },
]
