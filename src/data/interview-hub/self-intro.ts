import type { IntroHookCard, ResumeDefenseItem, SelfIntroScript } from './types'

export const selfIntroScripts: SelfIntroScript[] = [
  {
    id: 'intro-standard',
    label: '主力完整版（强烈推荐）',
    duration: '约 1 分 40 秒',
    scene: '一面技术面 / 二面总监面 · 全栈工程师 / 前端技术经理通用',
    paragraphs: [
      '面试官您好，我叫 xxx，计算机本科，到现在做了 7 年研发。我这一路是从前端开发做起来的，后面带队做前端 Leader，最近这一年在极光矩阵担任全栈工程师和前端技术经理。',
      '前几年在天润新能、燃数科技和随行付，我基本把复杂前端和跨端这套打扎实了。在燃数带队从 0 做过 SCRM 系统、自定义拖拽表单和 Egg.js BFF；在随行付待了三年多，主导了服务茉莉奶白这些连锁品牌的 RestoSuite 餐饮低代码平台——用 Craft.js 加 Formily 一套 Schema 同时跑微信、抖音小程序和 H5，也从 0 搭过结行车链的 SaaS 和 Next.js 官网，还负责过 React Native App 和 Pushy 热更新，线上稳定撑过很大的业务盘子。',
      '去年 3 月到极光矩阵以后，我全面负责公司几条核心产品线的技术架构和团队交付，像 FunHub 短剧视频平台、AI Hiring Copilot 招聘系统、极光 PM 协作平台还有 Luma 相机。我们能并行推进这么多产品，核心是我把底座搭稳了——Monorepo、UI 体系、权限契约和自动化 CI 门禁全套复用，同时在团队里把 Cursor Rules、Figma MCP 这些 AI 编程工作流真跑起来了。我自己直接扛下了最难的那几块硬骨头：比如多人实时协同文档怎么彻底解决“幻影保存”、多维表格怎么做 SSE 多路复用、短剧 HLS 卡帧自愈，还有 Luma 相机端侧 ONNX/Skia 守住 2 秒响应和云端出图防重复扣费。',
      '总结下来，我最深的底子是 React 全栈、跨端工程化和带队治理，Node/Bun、Cloudflare 边缘全栈和 AI Agent 这套我都能独立带上线，Go 和 Python 侧我负责定接口契约和核心链路协同。今天挺期待跟您聊聊咱们团队的业务和难点，您看先从哪块聊起？',
    ],
    deliveryTips: [
      '语速放稳，每段中间停顿半秒，别像背课文；说到“扛下最难的硬骨头”时自然抬头看面试官，气场马上立住。',
      '绝不说“算是”“大概”“配合做了一点”这种发虚的词，讲自己做过的事就直给事实。',
      '结尾把球顺手抛给面试官（“您看先从哪块聊起？”），大概率直接引到你最熟的极光 PM / Luma / FunHub / 低代码里。',
    ],
  },
  {
    id: 'intro-short',
    label: '1 分钟精炼版',
    duration: '约 55 秒',
    scene: '节奏快的面试官 / 电话初筛 / HR 面',
    paragraphs: [
      '您好，我叫 xxx，计算机本科，7 年研发加带队经验，现在在极光矩阵做全栈工程师和前端技术经理。',
      '前 6 年在天润、燃数和随行付，一路从前端做到 Leader，做过新能源大屏、SCRM 加 BFF、服务连锁品牌的餐饮低代码平台，也带过 RN 跨端 App 和 Next.js 官网，从 0 到 1 搭架子和带团队交付经验很足。',
      '近一年在极光矩阵，我主导了公司核心产品的全栈架构和 AI 落地，包括短剧平台 SDK、AI 语音面试招聘系统、带多人协同和 MCP/CLI 的极光 PM，以及 RN + Skia + 端侧 ONNX 的 Luma 相机。我最拿手的是把复杂前端、全栈架构和 AI 能力真正稳定地做到线上可交付，同时靠工程门禁和 AI 工作流把团队交付速度提上去。您想重点了解哪段经历，我直接展开讲。',
    ],
    deliveryTips: [
      '电话面或初筛别超过 1 分钟，把“7 年资历 + 随行付低代码/RN + 极光矩阵 AI 全栈”三个锚点砸实就行。',
    ],
  },
  {
    id: 'intro-ai-focus',
    label: '偏 AI 应用 / Agent 岗专版',
    duration: '约 1 分 20 秒',
    scene: 'AI 独角兽 / 大厂 AI 应用团队 / Agent 全栈岗',
    paragraphs: [
      '您好，我叫 xxx，7 年全栈研发和前端管理经验，最近一年全力扎在 AI 原生应用和 Agent 工程落地上。',
      '我有很扎实的 React 全栈、低代码和跨端底子，在随行付带队做过大型餐饮低代码平台和 RN App。到极光矩阵之后，我带队把几条 AI 产品真正做到了线上：AI 招聘里的 LiveKit 实时语音面试和 Electron 本地优先录音客户端；极光 PM 里的多人协同、工作区智能体，以及给 Coding Agent 用的 MCP Server 和 CLI 工具生态；还有 Luma 相机端侧 ONNX/Skia 配合 Cloudflare 边缘工作流做语音修图。',
      '做了一年多 AI 应用，我最大的体会是搭 Demo 不难，难的是上线别翻车。所以我最拿手的是 AI 的工程兜底——防幻觉加原文引用、防误改做两阶段确认和人工审批、权限走单事实源默认拒绝、付费生图靠幂等键和 R2 归档先行防重复扣费。您对哪块感兴趣，我们可以直接往深了聊。',
    ],
    deliveryTips: [
      '这版直击 AI 团队最大痛点：“不缺写 Prompt 的人，缺能把 AI 稳定做上线的工程负责人”。',
    ],
  },
]

export const introHooks: IntroHookCard[] = [
  {
    hook: '钩子 1：多人协同“幻影保存”与 SSE 多路复用（极光 PM）',
    whyItWorks: '面试官一听就知道你踩过真实生产大坑，不是看文档搭的 Yjs Demo。',
    howToFollow: '顺势展开：Hocuspocus 零防抖 + 逐次权限复验 + Go CAS 版本落库 + 前端只认 durable_commit 状态向量；切 Sheet 复用 1 条 SSE 绕开浏览器 6 连接上限。',
  },
  {
    hook: '钩子 2：端侧 ONNX/Skia 2 秒底线 + 云端出图防重自愈（Luma 相机）',
    whyItWorks: '同时证明你的端侧性能功底、架构取舍能力和帮公司省真金白银的成本意识。',
    howToFollow: '顺势展开：简单抠图擦除端侧 ONNX 本地算，复杂重绘才上云；幂等键复用 + R2 归档先行 + D1 原子发布 + 租约崩溃巡检，宕机也不重复扣模型费。',
  },
  {
    hook: '钩子 3：团队怎么落地 AI 编程而不写出一堆“AI 屎山”',
    whyItWorks: '技术经理/Lead 必考题，直接拉开你和普通资深开发的差距。',
    howToFollow: '顺势展开：Cursor Rules + Figma MCP 规则显性化 → 小活 Auto / 大活先 Ask 定方案再 Plan 出清单 → oxlint / @shadcn/lint / 单文件 ≤ 200 行 / 包体积门禁自动拦红灯。',
  },
]

export const resumeDefenses: ResumeDefenseItem[] = [
  {
    risk: '质疑 1：在极光矩阵不到一年主导这么多大项目，是不是注水？',
    answer: '不慌也不急着辩解，直接给事实：我是架构负责人兼前端技术经理，不是单兵手写所有页面。几条线共用同一套 Monorepo、UI 体系、权限单事实源和 CI 门禁底座；组员按线推常规需求，我啃最难的 0-1 架构和稳定性硬骨头，加上 AI 编程工作流把重复代码省掉六七成，团队完全撑得住多线并行。',
  },
  {
    risk: '质疑 2：前端、后端、移动端、AI 你到底哪个最深？',
    answer: '直说边界最显专业：基本盘和最深护城河是 React 生态、跨端工程化和前端架构治理；Node/Bun、Cloudflare 边缘全栈、数据库建模和 AI Agent 工程化能独立闭环上线；Go 和 Python 侧能读能改、负责定接口契约和语音链路协同，但不硬装做 Go 底层 GC 调优或炼丹训练模型。',
  },
  {
    risk: '质疑 3：简历里的“日流水 50 亿 / 年流水 5000 亿”是你做的？',
    answer: '主动降调显格局：那是公司/鑫联盟整体生态的业务盘子，写它是说明线上对零事故和高可用极其苛刻；我个人的贡献是守住低代码、官网和 RN App 的高稳定交付、热更新兜底与研发提效。',
  },
  {
    risk: '质疑 4：结赢伙伴 RN 项目写了“Webpack 动态 require 扫描路由”',
    answer: 'RN 默认打包器是 Metro 不是 Webpack！如果面试问到，明确说明当年是用的构建前 Node 扫描脚本生成路由映射表（或 Re.Pack），千万别在 Metro vs Webpack 上卡壳。',
  },
]
