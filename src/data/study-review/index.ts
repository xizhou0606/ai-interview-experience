import { reviewDay20261224 } from './day-2026-12-24'
import { reviewDay20261225 } from './day-2026-12-25'
import { reviewDay20261226 } from './day-2026-12-26'
import { reviewDay20261227 } from './day-2026-12-27'
import { reviewDay20261228 } from './day-2026-12-28'
import type { ReviewDay, ReviewDomain, ReviewRedline, ReviewTopic } from './types'

export type {
  ReviewCodeBlock,
  ReviewComparisonTable,
  ReviewDay,
  ReviewDomain,
  ReviewPitfall,
  ReviewRedline,
  ReviewSectionBlock,
  ReviewTopic,
} from './types'

export const REVIEW_DOMAINS: ReviewDomain[] = [
  '后端与并发',
  'AI 与 Agent',
  '前端与端侧',
  '容器与运维',
  '面试实战',
]

// 默认按日期倒序展示（最新复习日期在最前），支持页面内切换正序
export const studyReviewDays: ReviewDay[] = [
  reviewDay20261228,
  reviewDay20261227,
  reviewDay20261226,
  reviewDay20261225,
  reviewDay20261224,
]

export const allReviewTopics: ReviewTopic[] = studyReviewDays.flatMap((day) => day.topics)

export const studyReviewRedlines: ReviewRedline[] = [
  {
    id: 'redline-sse-mux',
    date: '2026-12-24',
    topicId: '2026-12-24-sse-multiplexing',
    wrong: 'SSE 多路复用是同时开多条连接，切 Sheet 时不停告诉后端切到哪了',
    right: '刚好相反：整个工作台只保活唯一 1 条 SSE 长连接，切 Sheet 发轻量 HTTP 换台改订阅',
  },
  {
    id: 'redline-r2-containers-db',
    date: '2026-12-25',
    topicId: '2026-12-25-cloudflare-luma-recovery',
    wrong: 'R2（或误说成 D2）和 Cloudflare Containers 都可以拿来当数据库',
    right: '绝对不行：R2 只能存大文件、Containers 易销毁重启；轻量用 D1，重型用外部 PG + Hyperdrive',
  },
  {
    id: 'redline-fsd-backend',
    date: '2026-12-25',
    topicId: '2026-12-25-redis-cache-lock-gateway-monorepo',
    wrong: '后端的 Server、Worker、Workflows 用的都是 FSD 架构',
    right: 'FSD 仅是前端目录 6 层规范；后端是三层架构/Monorepo 共享领域包（@app/*）被三端平级复用',
  },
  {
    id: 'redline-rag-mysql',
    date: '2026-12-25',
    topicId: '2026-12-25-rag-agent-mastra-workers',
    wrong: 'RAG 知识库不能用 PostgreSQL，得用 MySQL',
    right: '刚好相反：首选 Qdrant 或 PostgreSQL + pgvector 插件，业内基本不用 MySQL 做 RAG 向量检索',
  },
  {
    id: 'redline-onnx-mobile-only',
    date: '2026-12-26',
    topicId: '2026-12-26-onnx-tensorrt-selection',
    wrong: 'ONNX 只是专门给手机跑本地小模型的框架，且英伟达只收 ONNX',
    right: 'ONNX 是跨端通用模型标准协议（PDF），云端对接 TensorRT 也大量用；跑模型的是 ONNX Runtime，英伟达大模型也直读原始权重',
  },
  {
    id: 'redline-mq-redis',
    date: '2026-12-27',
    topicId: '2026-12-27-mq-async-correction',
    wrong: 'RabbitMQ / Kafka 必须配合 Redis 才能跑',
    right: '只有 BullMQ 寄生在 Redis 内存上；RabbitMQ / Kafka 完全独立不依赖 Redis，项目里共存只是各干各的',
  },
  {
    id: 'redline-queue-sync',
    date: '2026-12-27',
    topicId: '2026-12-27-mq-async-correction',
    wrong: '队列要挨个排队，所以队列是一种同步行为',
    right: '刚好相反：队列最核心作用是把「同步干等」变成「异步秒回」（别把串行排队和同步阻塞混为一谈）',
  },
  {
    id: 'redline-k8s-f5',
    date: '2026-12-27',
    topicId: '2026-12-27-f5-vs-k8s',
    wrong: 'K8s 只能管无状态，且上了 K8s 就完全包含并替代了 F5',
    right: 'K8s 有 StatefulSet 也能管有状态（但常外置数据库）；K8s 未替代 F5 的外层高可用 VIP、硬件 SSL 卸载、WAF 与跨机房 GSLB',
  },
  {
    id: 'redline-pessimistic-3rd-party',
    date: '2026-12-28',
    topicId: '2026-12-28-locks-idempotency-redis',
    wrong: '涉及调第三方外部链路时，怕并发应该加数据库悲观锁',
    right: '工程大忌！会拖死数据库连接池；跨三方链路一律用「CAS 状态占位（pending→processing）+ 唯一幂等键」',
  },
  {
    id: 'redline-cas-new-table',
    date: '2026-12-28',
    topicId: '2026-12-28-locks-idempotency-redis',
    wrong: '实现 CAS 乐观锁必须在数据库单独建一张状态表',
    right: '完全不用新建表：直接在原表加 version 版本号字段，或单向流转直接复用原表 status 字段',
  },
  {
    id: 'redline-redis-lock-oom',
    date: '2026-12-28',
    topicId: '2026-12-28-locks-idempotency-redis',
    wrong: 'Redis 分布式锁不适合高并发，容易把内存吃满，高并发要走硬盘',
    right: '刚好相反：1 把锁 ~100 字节且几秒即删，10 万并发才占 ~10MB；越是高并发越要靠内存 Redis 挡在数据库前',
  },
  {
    id: 'redline-rag-all-llm',
    date: '2026-12-28',
    topicId: '2026-12-28-rag-production-80-20',
    wrong: 'RAG 的文档解析清洗、父子切片和元数据打标全都是交给 LLM 做的',
    right: '80% 靠确定性代码与专用解析器（PyMuPDF/MinerU/Docling/OCR）保快保准不篡改原文，硬权限标签 100% 代码写',
  },
]
