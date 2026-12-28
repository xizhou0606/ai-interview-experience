import type { ReviewDay } from './types'

export const reviewDay20261226: ReviewDay = {
  date: '2026-12-26',
  weekday: '周六',
  theme: '自信版自我介绍、Luma 端侧管线、ONNX/TensorRT、Kafka 集群与容器 K8s',
  summary: '打磨 1 分半自信自我介绍，拆透 Luma 端云修图、ONNX/TensorRT、Kafka 集群容错与 Docker/K8s。',
  topics: [
    {
      id: '2026-12-26-self-intro',
      date: '2026-12-26',
      timeLabel: '13:04',
      title: '面试自我介绍：去 AI 味 + 自信实在版',
      domain: '面试实战',
      tags: ['自我介绍', '去AI味', '主动抛钩子'],
      oneLiner: '删掉“算是/大概/配合着”，换“全面负责/亲自扛下/独立闭环”，主动抛出最熟的 3 个难点引面试官进主场。',
      sections: [
        {
          heading: '1 分半黄金三段公式',
          points: [
            '履历基本盘：7 年研发，从前端到 Leader/技术经理，在燃数和随行付从 0 到 1 搭过 SCRM、低代码、RN 跨端与规范。',
            '今年战绩 + 化解质疑：在极光矩阵全面负责 3 条 AI 产品线（底座复用 + AI 编程提效，非盲堆人力），亲自扛下协同防丢字、SSE 多路复用、AI 出图防重自愈。',
            '清晰边界 + 利落收尾：Web/跨端/Node/Cloudflare 独立闭环，AI Agent 生产落地，Go/Python 契约与语音协同；结尾“您看先从哪块聊起？”。',
          ],
        },
      ],
      interviewPoints: [
        '开场：7 年经验，从前端到技术经理，燃数/随行付深耕中后台、低代码、RN 跨端与工程规范。',
        '核心：今年在极光矩阵全面负责 AI 招聘、极光 PM、Luma 相机三条线，靠复用底座和 AI 工作流提效，亲自扛下协同一致性、SSE 多路复用和 AI 出图防重自愈。',
        '收口：React 全栈、跨端、Node/Cloudflare 与 Agent 工程都能独立闭环，您想先看哪一块？',
      ],
    },
    {
      id: '2026-12-26-luma-photo-pipeline',
      date: '2026-12-26',
      timeLabel: '13:44',
      title: 'Luma 相机端侧全链路：1 张照片 5 步流转',
      domain: '前端与端侧',
      tags: ['Luma', 'Skia', 'ONNX', 'Worklets', 'Nitro', 'WASM'],
      oneLiner: 'JS 只当轻量指挥官，ONNX 当「AI 眼睛」0.2 秒出蒙版，Skia 当「GPU 画笔」千核并行 60fps 渲染。',
      analogy: '1200 万像素像巨型 Excel 表，JS 会计逐格算会卡死；Skia 叫来 GPU 1000 个工人 5ms 同时涂完。',
      sections: [
        {
          heading: '5 步端云分工',
          points: [
            '1. 取景（VisionCamera + Worklets + Nitro）：副线程处理 + 共享内存零拷贝（砸掉老 RN JSON 跨桥序列化）。',
            '2. 洗底片（WASM）：运行 LibRaw / Lensfun 等 C++ 摄影库做 RAW 显影和畸变矫正。',
            '3. 本地识别（ONNX Runtime + MediaPipe）：不联网省成本，0.2 秒吐出黑白 Mask 描边纸。',
            '4. 实时渲染（Skia GPU Shader）：拿原图 + Mask 做 60fps 调色曲线、HSL、虚化与液化，拖滑块不重跑 ONNX。',
            '5. 复杂重绘上云：换晚霞、换衣服等本地小模型搞不定的任务路由云端 Qwen-Image 3.0。',
          ],
        },
      ],
      interviewPoints: [
        '总思路：JS 只做调度，像素重活全移出主线程——取景走 Worklets+Nitro 零拷贝，RAW 走 WASM。',
        '端侧配合：ONNX Runtime 本地算分割 Mask，Skia 走 GPU Shader 做 60fps 调色液化，拖滑块不重跑模型。',
        '端云协同：简单高频本地免费跑，大面积语义重绘再走云端大模型配幂等防重。',
      ],
    },
    {
      id: '2026-12-26-onnx-tensorrt-selection',
      date: '2026-12-26',
      timeLabel: '13:58',
      title: 'ONNX、ONNX Runtime 与 TensorRT 及端侧选型',
      domain: 'AI 与 Agent',
      tags: ['ONNX', 'ONNX Runtime', 'TensorRT', 'Core ML', 'llama.cpp'],
      oneLiner: 'ONNX 是 AI 界的「PDF 标准格式」（不是模型），ORT 是阅读器，TensorRT 是英伟达显卡专属编译器（手机不用）。',
      analogy: 'PyTorch = Word；.onnx = PDF；ONNX Runtime = PDF 阅读器；TensorRT = 英伟达专属高速印刷机。',
      sections: [
        {
          heading: '关键辨析',
          points: [
            'ONNX 工程红利：训练与运行彻底解耦；一份文件跨 iOS/Android/Web/云端通用，算法客户端解耦且支持热更新。',
            'TensorRT 3 招提速：算子融合（少搬显存）+ FP16/INT8 量化 + 针对具体 N 卡挑最快 CUDA 实现，把云端单卡并发翻倍。',
            '英伟达不只收 ONNX：常规模型常用 ONNX→TensorRT；大模型云端主流用 vLLM / SGLang / TensorRT-LLM 直读原始权重。',
          ],
        },
      ],
      tables: [
        {
          title: '手机端本地推理选型矩阵',
          headers: ['场景', '主流方案', '原因'],
          rows: [
            ['跨端中小模型', 'ONNX Runtime / LiteRT', '一份文件双端通用，维护最省心'],
            ['纯 iOS 且抠体积', 'Core ML', '苹果原生零包体增量，ANE 功耗最优'],
            ['端侧大模型 LLM', 'llama.cpp (GGUF) / MLX / MNN', 'GGUF 量化生态统治端侧大模型'],
            ['超大型 App 极抠包体', 'NCNN / MNN', '纯 C++ 零依赖，体积远小于 ORT'],
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'ONNX 是专给手机跑小模型的框架，且英伟达显卡只接收 ONNX。',
          right: 'ONNX 是跨端标准格式协议（云端接 TensorRT 也常用），跑模型的是 ONNX Runtime；英伟达也支持 vLLM/TensorRT-LLM 直读权重。',
        },
      ],
      interviewPoints: [
        '定位：ONNX 是跨端通用模型格式协议，把训练和推理彻底解耦；手机端由 ONNX Runtime 调 Core ML/NNAPI/QNN 执行。',
        '选型：跨端中小模型用 ORT 最省维护成本；极抠包体切 Core ML/NCNN，跑本地 LLM 选 llama.cpp（GGUF）。',
        '云端区分：TensorRT 只用于英伟达 GPU 算子融合和量化加速，手机端没有 N 卡用不到。',
      ],
    },
    {
      id: '2026-12-26-kafka-cluster-idempotency',
      date: '2026-12-26',
      timeLabel: '14:25',
      title: 'Kafka 集群 3 铁律、3 挂 2 容错底线与分布式防丢防重公式',
      domain: '后端与并发',
      tags: ['Kafka集群', 'Partition', 'ISR', '防脑裂', '幂等', 'Outbox'],
      oneLiner: 'Kafka 靠「分区提速 + 单 Leader 读写 + ISR 扶正 + 3 台奇数防脑裂」做到多台不乱；防丢防重 = 上游重试 + 下游幂等。',
      sections: [
        {
          heading: '集群原理与容错底线',
          points: [
            '铁律 1（分区 Partition）：拆多条车道分散到多台机器并行读写，同订单号哈希进同一车道保序。',
            '铁律 2（副本 Leader/Follower）：每条车道仅 1 个 Leader 对外读写，Follower 只抄作业；Leader 挂了仅从 ISR（零落后副本）扶正。',
            '铁律 3（至少 3 台奇数）：选老大需过半数票防脑裂（2 台断网各 1 票卡死，3 台挂 1 台剩 2 台仍过半）。',
            '3 挂 2 极限与防线：3 台容错底线是挂 1 台，同时挂 2 台核心业务宁可拒写保一致；靠跨机房多可用区 + acks=all 防护（更高上 5 节点）。',
            '多机连接：容器用固定域名 / K8s StatefulSet 互认；业务代码配 bootstrap.servers 列表连上任意 1 台自动拉全集群地图并切主。',
          ],
        },
        {
          heading: '幂等与分布式防丢防重终极公式',
          points: [
            '幂等定义：同一请求执行 1 次和 100 次结果完全一样（按电梯幂等，付款不幂等）；靠唯一幂等键查重实现。',
            '终极公式：上游失败在主库打标重试（本地消息表 Outbox，保证至少投递一次）+ 下游靠唯一 ID 幂等去重（绝不重复算）。',
          ],
        },
      ],
      interviewPoints: [
        '集群原理：分区拆车道提速保序，单 Leader 读写加 ISR 扶正杜绝乱写，至少 3 节点跨机房部署配 acks=all 过半投票防脑裂。',
        '容错底线：3 节点容忍挂 1 台，极端挂 2 台默认停写保数据一致，绝不让落后副本上位。',
        '不丢不重：上游失败标记重试（至少一次）+ 下游唯一 ID 幂等去重。',
      ],
    },
    {
      id: '2026-12-26-docker-microservices-k8s',
      date: '2026-12-26',
      timeLabel: '14:45',
      title: 'Docker 容器本质、微服务与 K8s 适用边界',
      domain: '容器与运维',
      tags: ['Docker', '微服务', 'Docker Compose', 'K8s'],
      oneLiner: '容器 ≠ 多开端口，而是隔离环境与资源上限的精装单间；Docker Compose 管单机，K8s 管多机集群。',
      sections: [
        {
          heading: '选型边界',
          points: [
            '容器 3 价值：隔离 Node/Python 版本不打架、镜像打包开发/生产 100% 一致、锁死 CPU/内存防一处崩拖死整机。',
            '微服务 vs 容器：微服务管“怎么拆业务”，容器管“怎么打包隔离跑”；最佳实践是 1 容器只跑 1 核心服务（可开业务+监控多端口）。',
            '坚决不用 K8s：1~2 台机器、少量服务、无专职运维或 Serverless 已够用 → 用 Docker Compose + Nginx。',
            '必须上 K8s：多台机器几十个容器、要自动故障自愈/弹性扩缩容/零停机滚动回滚、大企业集群交付 → 优先云托管 ACK/TKE/EKS。',
          ],
        },
      ],
      interviewPoints: [
        '容器价值：不只是分端口，而是实现环境隔离、镜像一致交付和资源配额限制，遵循单容器单核心服务。',
        '编排选型：Compose 管单机，K8s 管多机集群；小体量坚决轻量，多机高可用、多服务高频发布和自动自愈扩缩容再上云托管 K8s。',
      ],
    },
  ],
}
