import type { ReviewDay } from './types'

export const reviewDay20261227: ReviewDay = {
  date: '2026-12-27',
  weekday: '周日',
  theme: 'one-2-all K8s 实战、F5 vs K8s、MQ 概念再纠偏、React Compiler 与 React Fiber 深度原理',
  summary:
    '这一天上午结合本地 one-2-all 仓库源码实证剖析企业级项目上 K8s 的 5 大硬理由，并彻底厘清 K8s 与 F5 的上下游配合关系；随后纠偏 MQ 与同步/异步的易混概念，下午把 React Compiler 安全上线策略与 React Fiber（链表时间切片、6 大完整优势、Hooks 为什么不能写 if 里）讲到彻底有画面。',
  topics: [
    {
      id: '2026-12-27-one2all-k8s-stateful',
      date: '2026-12-27',
      timeLabel: '15:40 – 15:48',
      title: '源码实证：one-2-all 为何上 K8s & K8s 管理无状态 vs 有状态',
      domain: '容器与运维',
      tags: ['one-2-all', 'Kubernetes', 'Deployment', 'StatefulSet', 'Istio', 'Ingress'],
      oneLiner:
        'one-2-all 拥有十几个异构微服务并按 SKU 独立发版、深度绑死 K8s/Istio/Prometheus 云原生生态，是上 K8s 的教科书案例；K8s 并非只能管无状态，但生产主流是用 K8s 管无状态服务、核心数据库放外部托管或固定专机。',
      sections: [
        {
          heading: '1. one-2-all 上 K8s 的 5 个硬理由（仓库 deploy/k8s 实证）',
          points: [
            '微服务数量多且异构：4 个核心 Go 服务（user-service/platform-ops/doc-collab/integration-hub）+ 5 个 SKU 拆分服务 + Vue 3 前端 + Python langgraph-orchestrator + Temporal 三件套，CI 按目录变更推 Harbor 镜像，靠 kubectl rollout restart 独立滚动发版。',
            '服务间 RPC 互认 + 共享入口：内部 RPC 直接写 K8s 永久内部域名（如 one2all-user-service.one2all.svc.cluster.local:8080）不写死 IP；外部用 K8s Ingress 拦截 /one2all/api/v1/... 前缀实现同集群多系统隔离。',
            '本身是云原生运维平台：直接使用 Istio（VirtualService/DestinationRule）做超时、重试和连续 5 次 5xx 自动熔断踢出 30 秒，并集成 Promtail/Prometheus/Grafana。',
            '统一配置与隔离：ConfigMap 管 modules 开关、Secret 管密钥、one2all Namespace 整套隔离便于企业交付。',
            '教科书式动静分离：本地开发用 Docker Compose，生产 K8s 编排全部无状态业务容器，PostgreSQL / Redis / Qdrant 放在独立固定主机（192.168.113.115）供所有 Pod 共用。',
          ],
        },
        {
          heading: '2. K8s 只能管无状态服务吗？',
          points: [
            '不是！K8s 内置两套控制器：Deployment 管无状态（把容器当一次性纸杯随时扩缩销毁），StatefulSet + 持久卷（PV/PVC）专门管有状态（固定身份证域名 kafka-0/1/2 + 绑定独立硬盘重启不丢数据）。',
            '生产仍常把 PG/Redis 放 K8s 外面的 3 个实话：降低磁盘 IO 与存储卷故障排查成本、云 RDS/专机更稳更易灾备、避免团队自研维护复杂 K8s Operator。',
          ],
        },
      ],
      interviewAnswer:
        '像 one-2-all 这种包含十几个 Go/Python/Vue/Temporal 异构服务且要按 SKU 独立发版、服务间靠内部 DNS 调 RPC、并依赖 Istio 熔断重试和 Ingress 路由的系统，上 K8s 是最合理的选择。同时 K8s 并非只能管无状态（有 StatefulSet + PV/PVC 支持有状态），但在工程落地时，我们坚持“本地 Compose 开发 + 生产 K8s Deployment 编排无状态微服务 + PG/Redis/Qdrant 外置独立托管”的稳妥架构，把数据库灾备和 IO 风险降到最低。',
    },
    {
      id: '2026-12-27-f5-vs-k8s',
      date: '2026-12-27',
      timeLabel: '16:50 – 16:54',
      title: 'F5 与 Kubernetes（K8s）的区别：并非竞品，而是上下游协同',
      domain: '容器与运维',
      tags: ['F5 BIG-IP', 'Kubernetes', 'ADC', 'WAF', 'GSLB', '南北向流量'],
      oneLiner:
        'F5 是机房大门口的「流量入口管家（ADC 负载均衡 + 安全 + 容灾）」，K8s 是门里面的「容器应用大管家（编排 + 东西向通信）」；K8s 覆盖了基础四/七层负载，但替代不了 F5 的硬件 SSL 卸载、WAF、外层高可用 VIP 和跨机房 GSLB。',
      codeBlocks: [
        {
          title: '金融/大企业生产经典协同链路',
          language: 'text',
          code: `外部用户 ──▶ F5 BIG-IP（机房边界大门：硬件 SSL 卸载 · WAF/抗 DDoS · GSLB 跨机房容灾）
             ──▶ K8s Ingress / Gateway（七层域名/路径路由）
             ──▶ K8s Service（四层负载均衡 & 东西向微服务互访）
             ──▶ 应用 Pod（弹性扩缩容 · 故障自愈）`,
        },
      ],
      tables: [
        {
          title: 'F5 vs K8s 核心维度与替代边界对比',
          headers: ['对比维度', 'F5（F5 BIG-IP）', 'Kubernetes（K8s）'],
          rows: [
            ['核心定位', '应用交付控制器（ADC）/ 企业级硬件负载均衡', '纯软件容器编排与集群管理平台'],
            ['流量方向', '主管南北向流量（外部用户 → 机房/集群大门）', '主管东西向流量（微服务 Pod 互访）及集群内路由'],
            ['K8s 已覆盖的能力', '常规四/七层负载均衡、域名路径分发、基础健康探活', '由 Service（kube-proxy/IPVS）+ Ingress Controller（Nginx/Envoy）接管'],
            ['K8s 替代不了的能力', '自建机房外层高可用 VIP、专用硬件芯片 SSL 卸载、企业级 WAF/抗 DDoS、跨机房 GSLB 容灾、纳管非容器老系统', 'Service: LoadBalancer 在自建机房只是空壳接口，软负载全吃业务机 CPU'],
          ],
        },
      ],
      sections: [
        {
          heading: '上了 K8s 到底还需要买 F5 吗？（3 类环境选型结论）',
          points: [
            '公有云（阿里云/AWS/腾讯云）：不需要 F5，直接用云厂商自带 SLB / CLB / ALB 对接 K8s。',
            '中小规模自建机房：可以不用 F5，用开源 Keepalived / MetalLB + Nginx Ingress 低成本平替外层入口。',
            '大型企业 / 银行金融自建机房：依然采用 F5 + K8s 黄金组合（还可装 F5 CIS 插件监听 K8s 扩缩容自动更新转发池），F5 守大门保安全与多机房容灾，K8s 管门内微服务调度。',
          ],
        },
      ],
      interviewAnswer:
        'F5 和 K8s 处于基础设施的不同层级，是上下游配合而非替代关系。K8s 通过 Service 和 Ingress 接管了以前 F5 做的部分常规四/七层路由和健康检查，但自建机房最外层的高可用 VIP、不占业务 CPU 的硬件 SSL 卸载、企业级 WAF/抗 DDoS、跨数据中心 GSLB 容灾以及非容器老系统的统一接入，原生 K8s 都不具备。所以公有云用云 SLB+K8s，中小自建用 MetalLB+Nginx+K8s，金融大厂自建机房则继续用 F5 守大门 + K8s 管集群内部。',
    },
    {
      id: '2026-12-27-mq-async-correction',
      date: '2026-12-27',
      timeLabel: '16:08 – 16:17',
      title: 'MQ 关键概念彻底纠偏：独立 MQ 不依赖 Redis、队列是异步而非同步',
      domain: '后端与并发',
      tags: ['MQ纠偏', '异步解耦', '同步vs异步', '串行vs并行', 'BullMQ'],
      oneLiner:
        '独立 MQ（RabbitMQ/Kafka/RocketMQ）自带硬盘存储引擎和消息协议，完全不依赖 Redis（只有 BullMQ 寄生在 Redis 内存上）；队列最核心的作用恰恰是把「同步干等」变成「异步秒回」！',
      sections: [
        {
          heading: '1. 拆解两层最容易绕晕的误解',
          points: [
            'BullMQ vs 独立 MQ 底层原理：BullMQ + Redis 确实是通过 Redis 内存 + Lua 原子脚本拼出队列效果；但 RabbitMQ / Kafka 不只是“算法”，而是「内存 + 硬盘存储引擎 + 专用消息协议（ACK/死信队列/副本集群）」整套独立软件，跟 Redis 半毛钱依赖没有。',
            '同步/异步 vs 串行/并行（彻底分清！）：同步/异步看「发请求的人要不要原地干等」→ 队列让你扔进小票 0.1 秒就走人，是典型的异步！串行/并行看「后台干活是一个个做还是多人一起做」→ 队列里的小票既可以串行做，也可以开 10 个 Worker 并行做。',
            '队列铁三角永远不变：放任务的人（API Server / 生产者）→ 队列（先进先出排队架）→ 领活干的人（BullMQ 叫 Worker，Kafka/RabbitMQ 叫 Consumer 消费者）。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'MQ 一定要跟 Redis 配合？而且排队挨个办，队列应该是一种同步行为吧？',
          right: '两个都反了！① 只有 BullMQ 寄生 Redis，RabbitMQ/Kafka 完全独立；② 队列是把“同步干等”变成“异步解耦”的核心利器，千万别把“排队（有序）”和“同步（阻塞干等）”混为一谈！',
        },
      ],
      interviewAnswer:
        '队列的核心价值是把同步阻塞变成异步解耦——调用方把消息丢进队列立刻返回不干等，后台由 Worker/Consumer 按需串行或并行消费。技术选型上要分清寄生型队列库（BullMQ 依托 Redis 内存和 Lua 脚本，轻快零新集群）与独立专业 MQ（RabbitMQ/Kafka 自带硬盘持久化引擎与完整消息协议，完全不依赖 Redis）。',
    },
    {
      id: '2026-12-27-react-compiler',
      date: '2026-12-27',
      timeLabel: '16:28 – 16:40',
      title: 'React Compiler 原理与老项目防生产事故的 3 档上线开关',
      domain: '前端与端侧',
      tags: ['React 19', 'React Compiler', 'use no memo', '渐进上线', '性能优化'],
      oneLiner:
        'React Compiler 是打包编译期的自动性能管家，自动做精细缓存告别手写 useMemo/useCallback/React.memo；老项目上线绝不一把梭，靠单组件 "use no memo"、sources 目录过滤和 annotation 显式白名单三档精准控风险。',
      sections: [
        {
          heading: '1. 作用与版本兼容性',
          points: [
            '解决痛点：以前父组件一更新子组件默认全重绘，人工到处写 useMemo/useCallback 又丑又易漏依赖；React Compiler 在构建期静态分析依赖，精准只重算变更的那一小块 JSX/值。',
            '版本关系：随 React 19 推出并原生开箱即用，但以独立插件 babel-plugin-react-compiler 发布，React 17/18 装兼容运行时 react-compiler-runtime 同样可用。',
            '前提与安全机制：代码需遵守 Rules of React（渲染期不直接改 props/state、Hook 不写条件里）；遇到违规组件编译器默认安全跳过，配合官方 ESLint 提前扫描暴露隐患。',
          ],
        },
        {
          heading: '2. 怕不规范代码导致生产 Bug？3 种粒度精准开关',
          points: [
            '粒度 1（单组件/函数跳过）：在可疑组件顶部第一行写 "use no memo"; 即可精准放过。',
            '粒度 2（按文件/目录过滤）：在 babel-plugin-react-compiler 配置 sources 函数，做黑名单排除老目录（!filename.includes("src/legacy/")）或白名单仅放行新模块。',
            '粒度 3（最保守默认全关）：配置 compilationMode: "annotation"，默认所有文件都不编译，仅手动写 "use memo"; 的组件才开启，验证稳了再逐步扩量。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'React Compiler 精准跳过与渐进上线配置',
          language: 'tsx',
          code: `// 1. 单组件精准跳过（不规范历史组件兜底）
function LegacyForm() {
  "use no memo";
  // 编译器直接原样放过，不自动缓存
}

// 2. 构建配置按目录白名单渐进放量
{
  compilationMode: 'infer', // 或最保守 'annotation'（仅带 "use memo" 才编译）
  sources: (filename: string) => filename.includes('src/features/new-module/')
}`,
        },
      ],
      interviewAnswer:
        'React Compiler 在构建期自动完成精细化缓存，把开发者从满屏手写 useMemo/useCallback 中解放出来。在老项目落地时我们非常克制，绝不一把梭全开：先用官方 ESLint 规则扫描违反 Rules of React 的代码，上线初期通过 sources 目录白名单或 annotation 模式按新模块渐进开启，遇到历史遗留风险组件直接加 "use no memo" 精准跳过，既吃性能红利又守住生产稳定性。',
    },
    {
      id: '2026-12-27-react-fiber-hooks',
      date: '2026-12-27',
      timeLabel: '16:40 – 17:26',
      title: 'React Fiber 彻底拆解（时间切片 + 6 大优势 + Hooks 抽屉原理）',
      domain: '前端与端侧',
      tags: ['React Fiber', '时间切片', '双缓存树', 'Lane优先级', 'Hooks链表', 'Suspense'],
      oneLiner:
        'Fiber 把老 React 不可中断的递归大渲染，改成链表卡片 + while 循环的可中断时间切片调度；6 大优势一口背全：「可中断、分优先、撑并发、双缓存、扩能力、统底座」；Hooks 存在 Fiber 抽屉链表里只认调用序号，所以绝不能写进 if！',
      analogy:
        '浏览器只有 1 只手（主线程）。搜 1 万条商品列表时，老 React 像滑梯（递归）滑下去停不下来，把打字卡死 200ms；Fiber 给每个组件发张带 child/sibling/return 箭头的卡片，每算 5ms 就松手让浏览器先响应打字，后台草稿纸全算好再一口气换展板！',
      sections: [
        {
          heading: '1. Fiber 解决卡顿的 4 步慢动作',
          points: [
            '链表卡片替代递归：每个组件对应一个 Fiber 节点，用 child（大儿子）、sibling（右兄弟）、return（老爸）指针串起，用 while 循环遍历，随时可记住当前节点暂停并恢复。',
            '时间切片（~5ms 让权）：每帧 16.6ms，每算约 5ms 抬头看表，发现快超时或用户刚敲键盘立刻把主线程还给浏览器。',
            '优先级调度（Lane）：输入/点击/动画等紧急任务立刻插队先算，低优大数据列表延后，发现旧搜索词过时直接撕掉草稿重算不浪费算力。',
            '双缓存树 + 两阶段提交：Render 阶段在内存后台草稿树（workInProgress）可中断地算 Diff、绝不碰真实页面；Commit 阶段一口气同步切换 current 指针更新 DOM，绝不出现画一半的残缺闪屏。',
          ],
        },
        {
          heading: '2. Fiber 完整的 6 大核心优势（缺一不可）',
          points: [
            '① 可中断恢复（时间切片解决主线程假死）；② 优先级调度（急事插队 + 过时任务及时丢弃）；',
            '③ 撑起 React 18/19 并发特性：useTransition 给慢渲染贴“不着急”标签防挡打字；Suspense 让快模块先出、慢模块先骨架屏，SSR 还能「选择性注水」——用户先点哪块 Fiber 优先激活哪块！',
            '④ 双缓存两阶段提交（画面绝不撕裂白屏）；',
            '⑤ 扩展组件能力：Fragment（<> 空标签支持多兄弟节点不套多余 div）、Portal（弹窗挂外层 DOM 防被 overflow 裁切）、Error Boundary（局部保险丝防单模块报错搞白整页）；',
            '⑥ 统一底座（Hooks + 跨端解耦）：Hooks 挂在 Fiber 节点上，且把「大脑（Reconciler 调度 Diff）」和「画笔（Renderer：react-dom / react-native / react-native-skia）」彻底劈开，一套大脑通吃多端。',
          ],
        },
        {
          heading: '3. 为什么 Hooks 绝对不能写在 if 或循环里？（3 格抽屉模型）',
          points: [
            '函数组件每次更新都会把函数从头重跑一遍，普通 let 局部变量全销毁；useState 能记住值，是因为 React 在函数外面的 Fiber 档案卡里挂了一排顺序链表抽屉（memoizedState）：第 1 格存 name、第 2 格存 age、第 3 格存 city。',
            '最关键的秘密：抽屉格子上【没有写变量名】，React 只认“你是第几个调用的”！一旦把 age 塞进 if 且条件变成 false 跳过了这一行，后面的 city 就成了第 2 个调用，React 会直接把第 2 格的 28 塞给 city，整个组件状态全部错位串台！',
          ],
        },
      ],
      codeBlocks: [
        {
          title: '为什么 Hook 写进 if 会让 Fiber 抽屉彻底串台',
          language: 'tsx',
          code: `function Profile({ showAge }: { showAge: boolean }) {
  const [name] = useState("张三");   // 第 1 次调用 -> 拿第 1 格 ("张三")
  if (showAge) {
    const [age] = useState(28);      // showAge=false 时跳过！
  }
  const [city] = useState("北京");   // 变成了第 2 次调用 -> React 只认序号，把第 2 格的 28 塞给了 city！
}
// Fiber.memoizedState 抽屉链表：[ 第1格: "张三" ] -> [ 第2格: 28 ] -> [ 第3格: "北京" ]`,
        },
      ],
      interviewAnswer:
        'Fiber 是 React 为解决长递归阻塞主线程而重构的可中断、带优先级调度引擎，完整带来了六大优势：可中断时间切片防卡顿、Lane 优先级插队、撑起 useTransition/Suspense 与 SSR 选择性注水、双缓存两阶段提交（Render 内存草稿可中断，Commit 同步上屏防撕裂）、Fragment/Portal/Error Boundary 能力扩展，以及统一的 Hooks 与跨端解耦底座。也正因为 Hooks 是按调用顺序挂在 Fiber 节点的 memoizedState 链表抽屉里且不记录变量名，所以 Hook 严禁写在 if 或循环中，否则跳过一次就会导致后续状态全部错位串台。',
    },
  ],
}
