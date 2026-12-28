import type { ReviewDay } from './types'

export const reviewDay20261227: ReviewDay = {
  date: '2026-12-27',
  weekday: '周日',
  theme: 'one-2-all K8s 实战、F5 vs K8s、MQ 纠偏、React Compiler 与 React Fiber',
  summary: '拆透 one-2-all 上 K8s 源码实证与 F5 配合边界，纠偏 MQ 异步本质，吃透 React Compiler 与 Fiber。',
  topics: [
    {
      id: '2026-12-27-one2all-k8s-stateful',
      date: '2026-12-27',
      timeLabel: '15:40',
      title: '源码实证：one-2-all 为何上 K8s & 无状态 vs 有状态',
      domain: '容器与运维',
      tags: ['one-2-all', 'K8s', 'Deployment', 'StatefulSet', 'Istio'],
      oneLiner: 'one-2-all 有十几个异构微服务并重度绑定 Istio/Ingress 云原生生态；生产主流是 K8s 管无状态服务，PG/Redis 外置托管。',
      sections: [
        {
          heading: 'one-2-all 上 K8s 的 5 个硬理由',
          points: [
            '十几个异构容器：4 核心 Go + 5 SKU + Vue + Python LangGraph + Temporal，按变更单独推 Harbor 并滚动重启。',
            '内网 DNS + 统一入口：RPC 直调 *.one2all.svc.cluster.local 固定域名；Ingress 按路径前缀共享集群入口。',
            '绑定云原生生态：用 Istio 做超时重试与连续 5 次 5xx 熔断踢出 30s，原生对接 Prometheus/Grafana/Promtail。',
            '配置与交付规范：ConfigMap/Secret/Namespace 统一隔离，便于私有化交付。',
            '无状态 vs 有状态：K8s 有 StatefulSet+PV 也能管有状态，但生产更稳妥的做法是 K8s Deployment 管无状态，PG/Redis/Qdrant 放外部专机或 RDS。',
          ],
        },
      ],
      interviewPoints: [
        '原因：十几个 Go/Python/Vue/Temporal 服务需按 SKU 独立滚动发版，且依赖内部 DNS、Ingress 和 Istio 熔断治理。',
        '有状态边界：K8s 不是不能管有状态（有 StatefulSet），但生产为降低存储 IO 与灾备排错风险，通常 K8s 专管无状态、数据库放外部托管。',
      ],
    },
    {
      id: '2026-12-27-f5-vs-k8s',
      date: '2026-12-27',
      timeLabel: '16:50',
      title: 'F5 与 K8s 的区别：上下游协同而非替代',
      domain: '容器与运维',
      tags: ['F5 BIG-IP', 'K8s', 'ADC', 'WAF', 'GSLB'],
      oneLiner: 'F5 是机房大门的「流量与安全总管（南北向）」，K8s 是门内的「容器编排大管家（东西向）」，生产常配合使用。',
      codeBlocks: [
        {
          title: '金融/政企经典生产链路',
          language: 'text',
          code: `外部用户 ─▶ F5（硬件 SSL 卸载 · WAF/抗 DDoS · GSLB 跨机房容灾）
         ─▶ K8s Ingress（七层域名路由）─▶ K8s Service（四层负载）─▶ Pod`,
        },
      ],
      tables: [
        {
          title: 'K8s 能替代 vs 替代不了 F5 的能力',
          headers: ['分类', '具体能力'],
          rows: [
            ['K8s 已覆盖', '常规四层负载（Service）、七层域名路径路由（Ingress）、软 SSL 终止、容器健康探活'],
            ['K8s 替代不了', '自建机房外层高可用 VIP、专用芯片硬件 SSL 卸载、企业级 WAF/抗 DDoS、跨机房 GSLB、纳管老系统'],
            ['环境选型', '公有云用云 SLB；中小自建用 MetalLB/Keepalived+Nginx；金融大厂自建用 F5 + K8s（配 CIS 联动）'],
          ],
        },
      ],
      interviewPoints: [
        '关系：F5 守边界南北向流量，K8s 管集群内编排与东西向通信，不是替代而是上下游配合。',
        '差异：K8s 覆盖基础四七层路由，但缺自建机房外层高可用 VIP、硬件 SSL 卸载、企业 WAF 和跨机房 GSLB。',
        '选型：公有云用云 SLB，中小自建用 MetalLB+Nginx，金融大厂继续 F5+K8s。',
      ],
    },
    {
      id: '2026-12-27-mq-async-correction',
      date: '2026-12-27',
      timeLabel: '16:08',
      title: 'MQ 关键概念纠偏：独立 MQ 不依赖 Redis、队列是异步',
      domain: '后端与并发',
      tags: ['MQ纠偏', '异步解耦', '同步vs异步', '串行vs并行'],
      oneLiner: '独立 MQ（RabbitMQ/Kafka）自带硬盘引擎完全不依赖 Redis；队列的核心是把「同步干等」变成「异步秒回」。',
      sections: [
        {
          heading: '两个高频混淆点一次理清',
          points: [
            '寄生 vs 独立：只有 BullMQ 寄生在 Redis 内存+Lua 上；RabbitMQ/Kafka 自带硬盘引擎与协议，与 Redis 零依赖。',
            '同步/异步 vs 串行/并行：同步/异步看调用方等不等（队列秒回 = 异步）；串行/并行看后台 1 个还是多个 Worker 消费。',
            '铁三角固定结构：生产者（API Server）→ 队列（先进先出）→ Worker / Consumer（消费者）。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'MQ 必须配 Redis，且排队办事说明队列是一种同步行为。',
          right: '两个都反了！独立 MQ 不依赖 Redis；队列是典型的异步解耦（扔进去立刻返回，不原地干等）。',
        },
      ],
      interviewPoints: [
        '本质：队列把同步阻塞变成异步解耦，调用方秒回不干等，后台按需串行或并行消费。',
        '区分：BullMQ 是寄生 Redis 的轻量库；RabbitMQ/Kafka 是自带持久化与协议的独立中间件，不依赖 Redis。',
      ],
    },
    {
      id: '2026-12-27-react-compiler',
      date: '2026-12-27',
      timeLabel: '16:28',
      title: 'React Compiler 原理与老项目 3 档安全上线开关',
      domain: '前端与端侧',
      tags: ['React 19', 'React Compiler', 'use no memo', '渐进上线'],
      oneLiner: '打包期自动精细缓存告别手写 useMemo/useCallback；老项目靠 3 档开关渐进放量防生产事故。',
      sections: [
        {
          heading: '版本支持与 3 档控风险开关',
          points: [
            '版本兼容：随 React 19 推出原生开箱，但作为独立 Babel 插件，React 17/18 装 react-compiler-runtime 也能用。',
            '开关 1（单组件跳过）：函数首行加 "use no memo"; 精准放过不规范老组件。',
            '开关 2（按目录过滤）：插件配 sources 白名单仅对新目录开启，或黑名单排除 legacy 目录。',
            '开关 3（最保守默认全关）：设 compilationMode: "annotation"，仅手写 "use memo"; 才编译，上线前先跑官方 ESLint 扫 Rules of React。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: '精准跳过与目录白名单',
          language: 'tsx',
          code: `function LegacyForm() {
  "use no memo"; // 跳过该组件
}
// Babel 插件：{ compilationMode: 'annotation', sources: (f) => f.includes('src/new/') }`,
        },
      ],
      interviewPoints: [
        '作用：编译期自动做精细缓存，减少人工手写 useMemo/useCallback 的心智负担和漏依赖 Bug。',
        '上线策略：先用 ESLint 扫违规代码，再通过 sources 白名单或 annotation 渐进放量，历史风险组件用 "use no memo" 兜底跳过。',
      ],
    },
    {
      id: '2026-12-27-react-fiber-hooks',
      date: '2026-12-27',
      timeLabel: '16:40',
      title: 'React Fiber 原理、6 大优势与 Hooks 抽屉机制',
      domain: '前端与端侧',
      tags: ['React Fiber', '时间切片', '双缓存树', 'Lane', 'Hooks链表'],
      oneLiner: 'Fiber 用链表 + while 循环替代不可中断递归，实现时间切片、优先级插队与双缓存不撕裂；Hooks 存 Fiber 链表抽屉只认序号。',
      analogy: '浏览器只有 1 只手：老 React 递归像滑梯停不下卡死打字；Fiber 每算 5ms 就松手让浏览器响应输入，后台草稿画完一口气换展板。',
      sections: [
        {
          heading: '6 大完整优势口诀',
          points: [
            '1. 可中断恢复：链表卡片（child/sibling/return）+ while 循环，每 ~5ms 让权防卡顿。',
            '2. 优先级调度（Lane）：输入/点击插队先算，过时低优草稿直接丢弃。',
            '3. 撑并发特性：useTransition 降级慢渲染；Suspense 分块展示 + SSR 选择性注水（点哪块先激活哪块）。',
            '4. 双缓存两阶段：Render 在内存草稿树可中断；Commit 一口气同步改 DOM 不撕裂。',
            '5. 扩组件能力：Fragment（<> 多节点）、Portal（弹窗挂外层）、Error Boundary（局部保险丝防白屏）。',
            '6. 统底座解耦：Hooks 挂 Fiber 上；Reconciler（大脑）与 Renderer（DOM / RN / Skia 画笔）解耦。',
          ],
        },
        {
          heading: 'Hooks 为什么不能写在 if 里',
          points: [
            '抽屉链表存储：Hooks 数据按调用顺序存在 Fiber.memoizedState 链表里，格子上不写变量名，只认第几次调用！',
            '写进 if 的后果：条件为 false 跳过一次，后面所有 Hook 拿到的抽屉序号全部错位串台。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'Fiber 抽屉错位演示',
          language: 'tsx',
          code: `const [name] = useState("张三")   // 第 1 格
if (showAge) { const [age] = useState(28) } // false 时跳过！
const [city] = useState("北京")   // 成了第 2 次调用 -> 错误拿到第 2 格的 28！`,
        },
      ],
      interviewPoints: [
        '核心破局：用链表节点 + while 循环替代不可中断递归，Render 阶段时间切片+优先级可中断，Commit 阶段双缓存同步上屏防撕裂。',
        '6 大优势：可中断、分优先、撑并发（Transition/Suspense）、双缓存、扩能力（Fragment/Portal/错误边界）、统底座（Hooks+跨端解耦）。',
        'Hooks 规则：状态按调用序号挂在 Fiber.memoizedState 链表且不记变量名，所以严禁写进 if 或循环防抽屉错位。',
      ],
    },
  ],
}
