import type { InterviewEntry } from './types'

export const antigravityQaRecent: InterviewEntry[] = [
  {
    id: 'ag-20261229-direct-db',
    date: '2026-12-29',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '后端架构演进',
    priority: '必考',
    title: '一个完整的后端，过网关是不是可以不用 Redis / MQ / Worker 直接改数据库？',
    tldr: '完全可以！“网关 → 后端服务 → 直接读写数据库”本来就是最标准、最稳的完整后端；Redis、MQ、Worker 都是遇到性能或异步痛点后才按需加的组件，绝不是起步标配。',
    source: '反重力提问 · 2026-12-29 17:45',
    tags: ['后端架构', '直连 DB', 'Redis', 'MQ/Worker', '演进式设计'],
    points: [
      '什么时候直接改数据库最合适：① 中小并发 CRUD（MySQL / PostgreSQL 轻松扛几百上千 QPS，根本没到加缓存和削峰的程度）；② 需要强一致性（直接走数据库事务 ACID 心智负担最低，省掉缓存双写不一致、消息丢重、分布式事务等一堆坑）。',
      '什么时候才引入 Redis：① 读多写少、数据库查不过来时挡热点读请求；② 存天然短暂的状态：验证码、Session、接口限流计数、分布式锁。',
      '什么时候才引入 MQ + Worker：① 耗时任务异步化（发邮件、导大报表、AI 解析/生图、视频转码，绝不让 HTTP 请求傻等超时）；② 流量削峰填谷（秒杀抢票瞬间流量打过来先排队慢慢写库）；③ 下游多系统解耦和失败自动重试。',
      '架构铁律：好的架构是随业务瓶颈演进出来的，不要一上来把中间件堆满，徒增运维和排查复杂度。',
    ],
    spokenAnswer:
      '完全可以，而且中小体量或者强一致业务，我反而推荐“网关 → API Server → 直接走数据库事务”。因为 PostgreSQL 和 MySQL 本身扛几百上千 QPS 很轻松，直连能把 ACID 一致性拿死，省掉缓存不一致和消息重放一堆坑。只有真的出现三种信号我才加组件：读扛不住或要存临时态加 Redis；有耗时任务、流量洪峰或跨模块解耦才上 MQ + Worker。',
  },
  {
    id: 'ag-20261228-redis-setnx',
    date: '2026-12-28',
    side: '后端',
    channel: '反重力问答',
    topicGroup: 'Redis 分布式锁',
    priority: '必考',
    title: '为什么抢锁必须 1 步 `SET key val NX EX 10`，绝不能拆成「先 GET 再 SET」？',
    tldr: '拆成两步会出“并发同时通过”的竞态漏洞（TOCTOU）：A 和 B 在同一毫秒一起 GET 都看到锁空着，于是俩人全去 SET 并同时扣款；`SET NX EX` 把“检查空 + 占坑 + 设超时”合并成 Redis 单线程 1 步原子操作，天生绝不撞车。',
    source: '反重力提问 · 2026-12-28 16:26',
    tags: ['SET NX EX', '原子操作', '竞态条件', '防死锁', 'Lua 删锁'],
    points: [
      '先 GET 再 SET 为什么会炸：请求 A 发 GET 返回空 → 还没来得及发 SET → 请求 B 同一微秒发 GET 也返回空 → A 和 B 都以为自己抢到锁了，双双去执行扣款/调付费模型，锁彻底形同虚设。',
      '拆解 `SET lock:order:123 uuid NX EX 10` 每个参数：① `NX`（Not Exists）：只有 key 不存在时才写入成功，已存在直接失败；② `EX 10`：同时设 10 秒自动过期，防止拿到锁的机器突然断电造成永远不释放的死锁；③ `uuid`（随机唯一值）：标记这把锁是谁加的。',
      '单线程原子保证：Redis 执行单条命令是单线程串行的，A 和 B 同时发 `SET ... NX EX`，必然只有一个拿到 OK，另一个直接被挡在门外。',
      '释放锁的隐形坑：不能直接无脑 `DEL key`！万一 A 卡了 12 秒锁自动过期、B 抢走了锁，A 醒来直接 `DEL` 会把 B 的锁删掉！必须用 Lua 脚本原子判断 `if redis.call("get", key) == my_uuid then del` 才安全。',
    ],
    spokenAnswer:
      '抢分布式锁绝不能先查再写，因为高并发下两个请求同时 GET 都会看到锁是空的，然后一起通过直接造成重复扣费。用 Redis 一条命令 `SET key uuid NX EX 10` 就把“判断无人占坑、写入占位、设置过期防死锁”合成了单线程原子操作，绝对只会放行一个人。解锁时还要用 Lua 脚本比对 uuid，只删自己加的那把锁，防止超时误删别人的锁。',
    code: {
      title: '生产标准加锁 + Lua 安全解锁',
      snippet: `// 1. 一步原子抢锁（NX 互斥 + EX 10秒防死锁 + 唯一 val 认主）
SET lock:job:9527 "req-uuid-a1b2" NX EX 10

// 2. Lua 原子解锁（防止超时误删别人的锁）
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
else
  return 0
end`,
    },
  },
  {
    id: 'ag-20261228-worklets-nitro',
    date: '2026-12-28',
    side: '前端',
    channel: '反重力问答',
    topicGroup: 'React Native 高性能原理',
    priority: '必考',
    title: 'React Native 里的 `+ Worklets` 和 `+ Nitro`（Nitro Modules）到底是干什么的？',
    tldr: '老 RN 卡在两堵墙：全挤在 1 条 JS 线程里 + 跨原生通信要打包 JSON 传纸条。`Worklets` 把重 JS 搬到 UI/相机副线程跑，`Nitro` 用 C++ JSI 砸掉纸条窗口直接共享内存零拷贝。',
    source: '反重力提问 · 2026-12-28 16:20',
    tags: ['Worklets', 'Nitro Modules', 'JSI 零拷贝', 'Luma 相机', '60/120fps'],
    points: [
      '老 RN 为什么做相机/复杂动画会卡：① 线程堵死：手势、按钮点击、相机每帧分析全挤在一条 JS 主线程，一算重活立刻掉帧；② 过桥太慢：JS 调 Swift/Kotlin 像隔窗传 JSON 纸条，每秒序列化拷贝几十次几 MB 的图像直接卡爆。',
      'Worklets 的作用：让你把一小段 JS 函数直接扔到原生 UI 线程或相机帧处理线程里同步跑（不用来回找 JS 主线程），所以 Luma 相机的实时曝光波形、峰值对焦和弹簧手势才能稳稳跑在 60/120fps。',
      'Nitro Modules 的作用：基于新架构 C++ JSI 打造的极速零桥接原生模块框架，JS 可以直接拿到底层图片的内存引用（Zero-Copy），彻底免去 JSON 序列化和整图内存拷贝，调用速度和原生几乎无差。',
    ],
    spokenAnswer:
      '老 RN 经常被吐槽做图形卡，本质是 JS 单线程挤爆加上老 Bridge 传 JSON 纸条拷贝大图太慢。我们用 Worklets 和 Nitro 把这两堵墙全拆了：Worklets 把每帧画面分析和手势逻辑直接挪到相机线程和 UI 线程跑，完全不阻塞 React 主线程；Nitro Modules 则走 C++ JSI 直接传内存引用不拷贝图片，所以才能在 RN 里做出 60 帧的实时波形和专业暗房。',
  },
  {
    id: 'ag-20261228-cngdb-cnperf',
    date: '2026-12-28',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '底层工具链 / 芯片 DevTools',
    priority: '加分',
    title: '寒武纪 CNGDB / CNPerf 这种工具链开发是什么意思？被问到怎么接？',
    tldr: '它们是国产 AI 芯片对标英伟达 CUDA 生态的开发者工具：CNGDB = 芯片调试器（对标 `cuda-gdb`），CNPerf = 性能剖析器（对标 `Nsight`）；对方在摸底你有没有做过 DevTools / 性能采集可视化。',
    source: '反重力提问 · 2026-12-28 15:05',
    tags: ['CNGDB', 'CNPerf', '芯片工具链', 'Profiler', 'Perfetto Trace'],
    points: [
      'CNGDB（异构调试器）：普通 GDB 只调 CPU；AI 芯片是 CPU + 加速卡异构架构，CNGDB 让开发者能在芯片 Kernel 算子代码里打断点、单步、看芯片寄存器与片上内存、排查算子跑飞或芯片 Hang 死。',
      'CNPerf（性能分析 Profiler）：算子跑通还要跑快，它采集 CPU 到芯片的异步调度时间线（Timeline）、算子耗时、硬件 PMU 计数器（计算利用率/显存带宽/Cache 命中率），常导出成 Perfetto / Chrome Trace 可视化分析。',
      '对方潜台词：如果是招底层 C/C++，考 ELF/DWARF/ptrace/LD_PRELOAD 插桩/Ring Buffer；如果是招工具链前端/全栈，往往是做类似 Perfetto 的**海量 Trace 时间线可视化、火焰图、指标大屏与 IDE 调试面板**！',
      '实事求是高分接法：没直接做过国产芯片 GDB 绝不硬装，先点破自己清楚 CNGDB/CNPerf 对应的调试与剖析定位，再顺势切到自己最强的“工程可观测性（OpenTelemetry 链路追踪）、前端大屏/Canvas/GPU 渲染性能剖析与海量时间线可视化能力”。',
    ],
    spokenAnswer:
      'CNGDB 和 CNPerf 我了解，就是寒武纪对标英伟达 cuda-gdb 和 Nsight 的异构调试器和性能剖析器，一个查算子跑飞挂死，一个采集 Timeline 和硬件 PMU 定位瓶颈。我没直接写过芯片驱动层的 GDB 源码，但如果团队缺的是工具链配套的 Trace 时间线可视化、性能剖析工作台或全栈开发者工具，这块我做过 OTel 链路、高性能虚拟渲染和 Electron 桌面端，上手非常快。',
  },
  {
    id: 'ag-20261228-cas-lock-idempotent',
    date: '2026-12-28',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '并发一致性 · 锁与幂等',
    priority: '必考',
    title: 'CAS 乐观锁 vs 悲观锁 vs Redis 分布式锁 vs 幂等彻底区分（AI 研发岗连环深挖）',
    tldr: '一句话分清四个词：悲观锁进门先锁死（防撞但慢）；CAS 乐观锁在原表加 `version` 字段不锁门、落库前对版本号；Redis 锁在内存放个几十字节的临时占位 key 挡并发；幂等靠唯一业务键保证重复请求只生效一次。',
    source: '反重力提问 · 2026-12-28 12:08 ~ 14:09（连续 7 问汇总）',
    tags: ['CAS 乐观锁', '悲观锁 FOR UPDATE', 'Redis 分布式锁', '幂等性'],
    points: [
      '纠偏 1「CAS 要不要单独建状态表？」：完全不需要！就在原业务表（如订单/文档表）加一个 `version` 整型字段，更新时写 `UPDATE docs SET content=?, version=version+1 WHERE id=? AND version=5`，受影响行数为 0 说明被人抢先改了，报错重试即可。',
      '纠偏 2「只有三方链路才用悲观锁吗？」：不是按是否三方划分，而是按**写冲突概率和短事务特性**。读多写少、偶发并发用 CAS 乐观锁吞吐最高；热点秒杀/极高频改同一行余额且事务很短，CAS 反复重试反而打爆 CPU，这时用数据库悲观锁 `SELECT ... FOR UPDATE` 排队更稳。注意：调耗时外部三方接口绝不能长期占着数据库悲观锁，否则直接拖垮连接池！',
      '纠偏 3「Redis 分布式锁跟 CAS 差不多吗？高并发会不会把内存吃满？」：职责完全不同！Redis 锁防的是“同一毫秒两个并发请求同时进来调外部扣费接口（如 AI 生图）”，只存一个几十字节的临时 key + 10 秒过期时间，用完即删，10 万并发才占几 MB 内存，**绝不是拿 Redis 存全量订单状态**；CAS 守的是“数据库落盘不互相覆盖”；幂等守的是“网络超时重发或页面连点，最终结果只生效一次”。',
      '经典生产组合拳（Luma / 支付）：① 入口先验幂等键（已成功直接返回历史结果）；② Redis `SET NX EX` 拦并发防同时调三方；③ 落库带数据库唯一约束或 CAS 版本号兜底。',
    ],
    spokenAnswer:
      '这四个概念各守一道门，互相配合不是替代：悲观锁适合冲突极高、耗时极短的本地库内抢扣；CAS 乐观锁最常用，直接原表加 `version` 字段落库对版本，不锁表吞吐高；Redis 分布式锁是在内存放一个几十字节带 TTL 的临时占位 key，专挡并发重复进外部耗时链路（像调 AI 出图），不会吃满内存；幂等则是用唯一业务键保证哪怕超时重试十次，最终只扣一次钱、只出一次结果。',
    table: {
      headers: ['机制', '守哪道门', '实现位置', '最典型场景'],
      rows: [
        ['悲观锁', '进门就排队，不让别人碰', 'DB `FOR UPDATE`', '极高频抢扣同一库存/余额（短事务）'],
        ['CAS 乐观锁', '不阻塞读，落库前比对版本号', '原表加 `version` 列', '文档保存、审批流状态流转、低冲突更新'],
        ['Redis 分布式锁', '多实例同一瞬间只放 1 个进去', 'Redis `SET NX EX`（极轻）', '防并发重复调付费 AI / 定时任务防重跑'],
        ['幂等控制', '执行 1 次和 10 次结果完全一样', '唯一幂等键 + 唯一索引', '支付回调、用户手抖连点、MQ 重复消费'],
      ],
    },
  },
  {
    id: 'ag-20261228-livekit-elevenlabs',
    date: '2026-12-28',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '实时语音 AI 链路',
    priority: '高频',
    title: '`ai-interview` 里 LiveKit 和 ElevenLabs 分别是干嘛的？ElevenLabs 能做 STT / LLM 吗？',
    tldr: 'LiveKit 是开源 WebRTC 实时音视频电话交换机（解决超低延迟传输与抗弱网）；ElevenLabs 王牌是极度拟人的 TTS 语音合成（现在也出了 Scribe STT 和语音对话编排，但大脑推理 LLM 仍要接外部大模型）。',
    source: '反重力提问 · 2026-12-28 14:15 ~ 14:24',
    tags: ['LiveKit', 'WebRTC', 'ElevenLabs', 'STT/LLM/TTS', '语音面试'],
    points: [
      'LiveKit 的核心作用：自建 WebRTC 处理 NAT 穿透、多人房间、弱网丢包重传非常痛苦；LiveKit 提供现成房间与低延迟 UDP 音视频通道，而且它的 **LiveKit Agents** 框架能让 Python AI 像一个真人参会者一样进房间听语音、插话打断和发声。',
      'ElevenLabs 的能力边界：① 核心王牌是 **TTS（文字转语音）**——情绪起伏、停顿、呼吸感极像真人，流式首包延迟极低；② 它也推出了 **Scribe（STT 语音转文字）** 和 Conversational AI 平台；③ 它**不自己训练通用大语言模型（LLM）**，对话思考依然调用 DeepSeek / Qwen / GPT / Claude。',
      '我们在项目里的选型取舍：中文实时面试/修图既可以走“DashScope 流式 STT → DeepSeek/Qwen LLM → MiniMax/ElevenLabs 流式 TTS”的流式串联（可控、便宜、方便插业务工具调用），也可以切到 Qwen Realtime 端到端语音压到几百毫秒延迟。',
    ],
    spokenAnswer:
      'LiveKit 干的是底层实时通话通道和房间调度，走 WebRTC UDP 避免 TCP 丢包卡顿，还能把 Python AI Agent 塞进房间跟候选人实时语音互动；ElevenLabs 的核心长板是极度拟人的流式 TTS 语音合成，虽然它也补了 Scribe 语音识别和对话编排，但真正做业务思考的大脑 LLM 还是接我们自己的 Qwen 或 DeepSeek，双模链路兼顾中文效果、延迟和成本。',
  },
  {
    id: 'ag-20261228-rag-pipeline',
    date: '2026-12-28',
    side: '后端',
    channel: '反重力问答',
    topicGroup: 'RAG 知识库工程',
    priority: '必考',
    title: '如何搭建高质量 RAG 知识库？解析清洗和切片都是 LLM 做的吗？',
    tldr: 'RAG 效果差 80% 死在“垃圾进、垃圾出”，核心不在换向量模型，而在 6 步全链路治理；**关键澄清：文档解析清洗和切片主要靠专用解析工具和规则算法做，绝不是无脑全扔给 LLM**（太贵、太慢且易幻觉）。',
    source: '反重力提问 · 2026-12-28 14:42 ~ 14:46',
    tags: ['RAG 知识库', '文档解析清洗', '父子切片', '混合检索', 'Rerank'],
    points: [
      '澄清核心误区「解析和切片是 LLM 做的吗？」：不是！① 文档解析（保留 PDF 多栏、合并单元格表格、标题层级）用专用版面识别/解析引擎（如 MinerU、Docling、Unstructured、OCR/MuPDF）转结构化 Markdown，精准便宜不瞎编；② 切片用标题树/语义边界/父子切片算法，再挂上来源文件名、页码、权限角色等元数据标签；只有做“多模态图片描述”或“上下文摘要增强”时才局部用轻量 LLM 辅助。',
      '生产级 RAG 6 大关键步骤：① 高质量文档解析清洗（保表格、去页眉页脚乱码）；② 父子切片（小块精准检索 + 命中后返大块完整上下文）+ 元数据权限过滤；③ **混合检索**（BM25 关键词专治专有名词/型号/编号 + 向量检索专治语义同义词，RRF 融合）；④ **Rerank 精排**（Cross-Encoder 把粗召回 Top 50 精排到 Top 5，准确率暴涨）；⑤ 生成强约束 + 原文引用角标（Citations）防幻觉；⑥ 评测闭环（召回率 Recall@K、忠实度 Faithfulness、相关性，每次调参拿评测集跑分说话）。',
    ],
    spokenAnswer:
      '做好 RAG 不能只盯向量模型，我按六步抓：第一步用 MinerU/Docling 这类专用版面解析器保住表格结构、做父子切片和元数据权限标签——注意这一步靠解析器和规则算法，不靠 LLM 硬啃，便宜且不篡改原文；第二步上 BM25 加向量混合检索补齐专有名词盲区；第三步必加 Rerank 精排把噪声滤掉；第四步生成时强制绑定可点击原文引用；最后靠固定评测集盯召回率和忠实度持续迭代。',
  },
  {
    id: 'ag-20261227-f5-k8s',
    date: '2026-12-27',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '运维与基础设施 · F5 & K8s',
    priority: '高频',
    title: 'F5 和 K8s 区别是什么？K8s 包括了 F5 的功能吗？',
    tldr: 'F5 是机房最外层的硬件网络流量管家（负载均衡 + SSL 卸载 + 防火墙）；K8s 是管几百个容器生命周期的“大船长”（调度、拉起、扩缩容）；K8s 并不完全替代 F5，生产大厂常是「F5 站门外抗大流量 → 转给 K8s Ingress → 转 Pod」。',
    source: '反重力提问 · 2026-12-27 16:50 ~ 16:52',
    tags: ['F5 BIG-IP', 'Kubernetes', 'Ingress', '负载均衡'],
    points: [
      '定位彻底不同：F5 BIG-IP 只管**网络流量转发与安全**（把公网流量均匀分到多台机器、做硬件级 SSL 加解密和抗 DDoS/WAF），它不管你容器崩了怎么重启；K8s 核心管的是**容器编排与自愈**（挂一个 Pod 自动拉起一个、流量暴涨自动扩 10 个副本、滚动零停机发布）。',
      'K8s 有没有覆盖 F5 的部分功能？有重叠但不等于包含：K8s 自带 `Service`（集群内四层转发）和 `Ingress / Gateway API`（集群七层域名路径路由，常用 Nginx Ingress）。在纯云原生中小项目里，云 LB + K8s Ingress 可以不要昂贵的硬件 F5；但在金融/支付（如随行付）等私有化大机房里，依然由硬件 F5 在最外层扛高并发流量和安全合规，再把流量打到后端 K8s 集群节点上。',
    ],
    spokenAnswer:
      'F5 和 K8s 管的是两回事：F5 是机房门口的硬件交通警察兼保安，专门做大流量分发、SSL 卸载和防火墙；K8s 是机房里面的自动化船长，管容器怎么调度、挂了秒拉起、流量高自动扩容。虽然 K8s 的 Ingress 也能做七层路由，但大厂和金融机房里通常是上下游配合——外层 F5 抗硬件流量和安全合规，内层交给 K8s 管容器集群。',
  },
  {
    id: 'ag-20261227-k8s-stateful',
    date: '2026-12-27',
    side: '后端',
    channel: '反重力问答',
    topicGroup: 'Kubernetes 容器编排',
    priority: '高频',
    title: '`one-2-all` 为什么上 K8s？K8s 只能管理无状态服务吗？',
    tldr: '多微服务部署上 K8s 是为了声明式发版、崩溃秒自愈与按负载扩缩容；**纠偏：K8s 并不是只能管无状态！** 无状态用 `Deployment`，有状态（DB/Kafka）用 `StatefulSet + PVC` 持久化卷也能管，只是生产里数据库更常直接买云托管 RDS 省风险。',
    source: '反重力提问 · 2026-12-27 15:40 ~ 15:45',
    tags: ['K8s Deployment', 'StatefulSet', 'PVC', '无状态 vs 有状态'],
    points: [
      '为什么 `one-2-all` 这类多服务项目适合 K8s：里面拆了用户、平台运维、文档协同、集成网关等多个 Go 微服务，靠手登机器敲命令或单机 Docker Compose 很难做跨机器高可用、健康检查自动重启、滚动零停机发版和灰度回滚，K8s 一份 YAML 声明期望副本数全自动搞定。',
      '无状态服务（API Server / 前端 Nginx / Worker）：随便删一个重建一个，IP 变了也无所谓，用 K8s `Deployment` 管理最丝滑。',
      '有状态服务（PostgreSQL / Redis / Kafka）：重启后必须保留硬盘数据和固定节点身份，K8s 专门提供了 `StatefulSet`（固定主机名如 `kafka-0`、`kafka-1` + 有序启停）配合 `PV/PVC`（独立持久化磁盘，Pod 挂了重拉依然挂回原磁盘）。不过中小团队为了避免运维数据库炸盘，通常“无状态业务放 K8s，有状态数据库买云厂商 RDS/托管服务”。',
    ],
    spokenAnswer:
      'K8s 并不是只能管无状态服务。无状态 API 和 Worker 用 Deployment 管，随便扩缩容和重建；有状态的 DB、Kafka 其实也能用 StatefulSet 配 PVC 持久盘来管，固定网络标识且磁盘不随容器销毁。只是工程实践里，大家习惯把业务服务放 K8s 享受弹性与自愈，而核心数据库优先买云托管 RDS 降低运维风险。',
  },
  {
    id: 'ag-20261227-mq-redis-worker',
    date: '2026-12-27',
    side: '后端',
    channel: '反重力问答',
    topicGroup: '消息队列 · BullMQ & Worker',
    priority: '必考',
    title: 'MQ 为什么一定要配 Redis？BullMQ 是靠内存做队列吗？队列是同步还是异步？一定配 Worker 吗？',
    tldr: '不是所有 MQ 都靠 Redis——只有 **BullMQ** 是寄生在 Redis 内存数据结构上的轻量队列；队列核心价值是**异步解耦**（接口秒回、后台慢跑）；有队列就必须有 **Worker** 消费，不然任务只进不出。',
    source: '反重力提问 · 2026-12-27 16:08 ~ 16:15（连续 4 问汇总）',
    tags: ['BullMQ', 'Redis 队列', '异步解耦', 'Worker 消费者'],
    points: [
      '纠偏「MQ 一定要配 Redis 吗？」：不是！Kafka、RabbitMQ、RocketMQ 都是独立中间件，自带存储和网络协议，完全不需要 Redis。**只有 BullMQ** 是一个跑在 Node/Bun 里的库，它自己不存数据，必须借用 Redis 的 List / Sorted Set / Hash + Lua 脚本把消息存下来并实现延迟、重试、死信和状态流转。',
      '为什么叫“队列”？是同步还是异步？队列 = 食堂排队叫号机（先进先出 FIFO），它是**把同步阻塞变成异步非阻塞的核心武器**！比如用户一次传 500 份简历，接口直接把任务扔进队列立刻返回“已受理，处理中”（同步耗时 10ms），后台慢慢消化，用户完全不用卡死等 5 分钟超时。',
      '队列是不是一定要配合 Worker？是！队列只是个“放小票的篮子”，没有厨师（Worker 进程）不断从篮子里抽小票干活，任务永远不会执行。而且流量大时可以横向多开 5 个 Worker 一起抢小票并行加速。',
    ],
    spokenAnswer:
      '这里最容易混淆的是把 BullMQ 当成所有 MQ：Kafka 和 RabbitMQ 都是独立存盘服务不依赖 Redis；我们项目用的 BullMQ 才是基于 Redis 内存数据结构加 Lua 封装的轻量任务队列，省得为中小体量任务单独维护一套 Kafka。队列本质就是做异步解耦，接口把耗时任务投进去秒回，后台配多个 Worker 进程从队列领任务并发执行，挂了还能自动重试。',
  },
  {
    id: 'ag-20261227-react-compiler',
    date: '2026-12-27',
    side: '前端',
    channel: '反重力问答',
    topicGroup: 'React 19 · React Compiler',
    priority: '高频',
    title: 'React Compiler 是 React 19 出的吗？老代码不规范怕编错怎么按文件禁用或灰度？',
    tldr: 'React Compiler 在构建期自动分析组件数据流插入精细缓存，让你告别满屏手写 `useMemo`/`useCallback`；支持 React 17/18/19，遇到写法不规范的老组件直接加 `"use no memo"` 指令一键豁免，或按目录白名单灰度上线。',
    source: '反重力提问 · 2026-12-27 16:28 ~ 16:33',
    tags: ['React Compiler', 'React 19', 'use no memo', '渐进灰度'],
    points: [
      '核心作用与版本：随 React 19 生态推向稳定（但通过 runtime 包也兼容 React 17/18）。它不是运行时库，而是一个 Babel/SWC 编译插件——在打包时自动识别哪些值和 JSX 没变，直接生成缓存逻辑，实现接近“信号级”的精准跳过重渲染，减少人为写漏依赖数组带来的 Bug。',
      '担心老代码违反 React 规则（比如直接 mutate props/state）编出线上事故怎么办？有 3 道官方安全阀：① **单函数/单组件秒级逃生**：在函数顶部加一行 `"use no memo"`，编译器直接跳过它；② **按目录白名单渐进灰度**：在 compiler 配置 `sources: (filename) => filename.includes("src/features/new-module")`，先让新模块吃红利，老屎山不动；③ **上线前静态体检**：先跑 `eslint-plugin-react-compiler` 或 `react-doctor` 把不合规写法全扫出来，遇到违规代码编译器默认也会安全跳过而非强行编坏。',
    ],
    spokenAnswer:
      'React Compiler 是在编译阶段自动帮你做细粒度缓存，省掉到处手写 useMemo、useCallback 还不怕漏依赖。真在老项目落地我们绝不会一刀切全开：先跑静态规则扫描把直接改 props 这类违规写法找出来，打包配置用 sources 白名单按模块灰度开启，个别实在动不了的老组件在函数头加一行 `"use no memo"` 精准跳过，既享受性能红利又保生产零事故。',
  },
  {
    id: 'ag-20261227-fiber-hooks',
    date: '2026-12-27',
    side: '前端',
    channel: '反重力问答',
    topicGroup: 'React 核心 · Fiber & Hooks 原理',
    priority: '必考',
    title: 'React Fiber 全部优势拆透 + 为什么 Hooks 存 Fiber 链表里且绝对不能写在 if 里？',
    tldr: 'Fiber 不只为了“可中断不卡顿”，它同时撑起并发（Transition/Suspense）、扩展能力（Fragment/Portal/错误边界）和统一底层底座（Hooks 状态抽屉 + 跨端渲染）；Hooks 靠调用顺序对应 Fiber 抽屉第 1/2/3 格，写进 `if` 一跳过序号全串台！',
    source: '反重力提问 · 2026-12-27 16:40 ~ 17:24（连续 5 问汇总）',
    tags: ['Fiber 架构', 'memoizedState 链表', 'Hooks 不能放 if', 'Transition/Suspense'],
    points: [
      'Fiber 四大核心价值（别只背“可中断”）：① **可中断增量渲染 + Lanes 优先级**：树改链表（child/sibling/return），Render 找差异可随时打断让路给用户输入，Commit 同步一次性改 DOM 防撕裂；② **撑起并发特性**：没有 Fiber 的优先级车道和暂停恢复，就没有 `useTransition`（低优渲染）和 `Suspense`（挂起等数据）；③ **扩展组件能力**：支持多子节点 Fragment、跨 DOM 渲染的 Portal（弹窗不踩 overflow）、捕获子树崩溃的 ErrorBoundary；④ **统一底层底座**：作为 React Native / Web / Skia 的跨端统一协调层，同时承担函数组件的状态持久化容器。',
      '大白话秒懂 Hooks 原理：函数组件每次渲染都是把函数从头重跑一遍，普通局部变量跑完就销毁了；那 `useState` 怎么记住上次的值？**答案：存在这个组件对应的 Fiber 节点上的 `memoizedState` 单向链表“抽屉”里！**',
      '为什么 Hook 绝对不能写在 `if` / 循环里？React 存 Hook 时**不记变量名，只记格子顺序**——第 1 次调 `useState` 读第 1 格，第 2 次调 `useEffect` 读第 2 格，第 3 次调 `useState` 读第 3 格。如果第 2 个 Hook 包在 `if (flag)` 里，第一次 `flag=true` 存了 3 格，下次 `flag=false` 跳过了第 2 行，React 就会把原本第 2 格的 `useEffect` 数据硬塞给第 3 行的 `useState`，状态瞬间全串台报错！',
    ],
    spokenAnswer:
      'Fiber 的价值远不止“可中断防卡顿”，它把组件树改造成带优先级车道的链表结构后，顺手撑起了 React 18 的 Transition、Suspense 并发能力、Portal/ErrorBoundary，更重要的是它成了函数组件持久存状态的底座。函数组件每次重跑局部变量全没了，Hooks 其实就是按调用顺序一格格存在对应 Fiber 节点的 `memoizedState` 链表里——因为 React 只认格子序号不认名字，所以一旦把 Hook 写进 if 里跳过某一行，后面的格子序号就全错位串台了。',
  },
]
