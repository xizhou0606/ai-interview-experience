import type { ReviewDay } from './types'

export const reviewDay20261226: ReviewDay = {
  date: '2026-12-26',
  weekday: '周六',
  theme: '自信版自我介绍、Luma 端侧 AI/图形管线（ONNX/Skia/TensorRT）、Kafka 集群与幂等、容器与 K8s',
  summary:
    '这一天从面试开场的「去 AI 味自信自我介绍」出发，把 Luma 相机 1 张照片的端云 5 步流转（VisionCamera/Worklets/Nitro → WASM → ONNX → Skia → 云端）及 ONNX/TensorRT 选型拆解透彻；下午彻底攻克 Kafka 集群原理（分区/副本/3 节点防脑裂/3 挂 2 容错底线）、分布式防丢防重终极公式、Docker 容器本质以及 Compose vs K8s 边界。',
  topics: [
    {
      id: '2026-12-26-self-intro',
      date: '2026-12-26',
      timeLabel: '13:04 – 13:20',
      title: '面试自我介绍：去 AI 味 + 自信实在版（1 分半黄金结构）',
      domain: '面试实战',
      tags: ['自我介绍', '面试话术', '去AI味', '主动抛钩子'],
      oneLiner:
        '砍掉“算是、配合着、大概”等发虚词，换成“全面负责、亲自扛下、独立闭环”；用“底座复用 + AI 研发提效 + 亲自扛核心难点”自然化解 9 个月做 3 条产品线的质疑，并主动抛出最熟的 3 个难点引导面试官进你的主场。',
      sections: [
        {
          heading: '1. 黄金三段结构（1 分半钟，不背稿、像聊天）',
          points: [
            '第一段（履历基本盘）：计算机本科、7 年研发经验，从前端一路做到 Leader 和技术经理；在燃数与随行付从 0 到 1 搭过 SCRM、低代码拖拽平台，带队维护 React Native 跨端 App 和公司级规范。',
            '第二段（今年核心战绩 + 主动抛钩子）：今年 3 月到极光矩阵，全面负责 AI 招聘、极光 PM、Luma 相机三条核心产品线的全栈架构与交付；三条线共用底座与工程门禁，同时彻底跑通团队 AI 编程工作流，自己亲自扛下最容易出事的硬骨头（多人协同文档防丢数据、多维表格 SSE 多路复用、AI 出图防重与崩溃自愈）。',
            '第三段（清晰能力边界 + 利落收尾）：Web、跨端、Node/Bun 和 Cloudflare 边缘全栈可独立闭环，AI Agent 编排与安全管控有真实生产经验，Go/Python 负责契约设计和语音链路协同；结尾一句“您看想先从哪块聊起？”。',
          ],
        },
        {
          heading: '2. 变自信的 3 个关键微调',
          points: [
            '把发虚的谦辞（算是转了、配合着、大概就这些）全部替换成事实型强动词（全面负责、亲自扛下、独立闭环、我最拿手的是）。',
            '不要提前焦虑辩解“为什么 9 个月能做三个项目”，平淡自信地说出客观事实（底座复用 + AI 提效 + 扛核心难点），不急着自证反而更有底气。',
            '只往自我介绍里放你张嘴就能聊满 3 分钟的技术点，把最熟的难点当“钩子”引流进主场。',
          ],
        },
      ],
      interviewAnswer:
        '您好，我叫刘书瑞，计算机本科，7 年研发经验，一路从前端做到 Leader 和技术经理。前几段在燃数和随行付，我从 0 到 1 搭过 SCRM、低代码拖拽平台，也带队维护过 React Native 跨端 App 和公司级规范。今年 3 月到极光矩阵，我全面负责 AI 招聘、极光 PM 和 Luma 相机三条核心产品线的全栈架构和研发交付——三条线共用我搭的一套底座和工程门禁，同时把 AI 编程工作流在团队里彻底跑通了，我自己亲自扛下了多人协同文档防丢数据、多维表格 SSE 多路复用、AI 出图防重和崩溃自愈这些核心生产难点。现在 Web、跨端、Node/Bun 和 Cloudflare 边缘全栈我都能独立闭环，AI Agent 从编排到安全管控也有实战落地。您看想先从哪块聊起？',
    },
    {
      id: '2026-12-26-luma-photo-pipeline',
      date: '2026-12-26',
      timeLabel: '13:44 – 13:57',
      title: 'Luma 相机端侧全链路：1 张照片的 5 步流转（VisionCamera / WASM / ONNX / Skia）',
      domain: '前端与端侧',
      tags: ['Luma相机', 'Skia', 'ONNX', 'VisionCamera', 'Worklets', 'Nitro', 'WASM'],
      oneLiner:
        'ONNX 是手机里的「AI 眼睛」（0.2 秒识别出黑白蒙版 Mask），Skia 是手机里的「GPU 超级画笔」（叫手机显卡几千个核心并行重绘 1200 万像素，60fps 丝滑无延迟）——JS 只当指挥官，重活全部移出 JS 主线程！',
      analogy:
        '一张 1200 万像素照片是一张 4000×3000 的巨型 Excel 表，JS 线程只是 1 个打算盘的会计，让他逐格算颜色瞬间卡死；Skia 直接叫来 GPU 里 1000 个工人同时涂 1200 万个格子，0.005 秒刷完一帧！',
      sections: [
        {
          heading: '1. 慢动作拆解：1 张照片从快门到出图的 5 步流转',
          points: [
            '第 1 步（取景不卡顿：VisionCamera + Worklets + Nitro）：老 RN 跨桥传递图像帧像隔着防弹玻璃反复复印 JSON 递纸条，每秒 60 次直接卡爆；Worklets 把逻辑搬进原生副线程跑，Nitro Modules 直接砸掉玻璃共用底层内存地址（零桥接/零拷贝）。',
            '第 2 步（专业底片处理：WASM 影像管线）：把 LibRaw、Lensfun 等专业 C++ 摄影底层库编译进 WebAssembly，在端侧完成 RAW 显影和镜头畸变矫正。',
            '第 3 步（本地 AI 眼睛：ONNX Runtime + MediaPipe）：不联网不花云端钱，把照片喂给端侧轻量 .onnx 模型，0.2 秒吐出一张黑白 Mask 描边纸（白色=人像，黑色=背景）或完成小目标消除。',
            '第 4 步（GPU 超级画笔：@shopify/react-native-skia）：拿着原图 + ONNX 算出的 Mask 丢给 GPU Shader，按规则实时压暗/虚化背景、拉调色曲线、八色 HSL、局部涂抹和人像液化——用户反复拖滑块时无需重跑 ONNX，纯靠 Skia 60fps 零延迟重绘！',
            '第 5 步（复杂语义上云）：只有像“阴天换晚霞”“T 恤换西装”这种 15MB 本地小模型搞不定的大重绘，才自动路由到云端大模型（Qwen-Image 3.0）并走幂等防重。',
          ],
        },
      ],
      tables: [
        {
          title: 'Luma 相机 5 步动作与底层技术对照表',
          headers: ['用户动作', '上场技术栈', '大白话一句总结'],
          rows: [
            ['举起手机实时取景', 'VisionCamera + Worklets + Nitro', '副线程 + 零拷贝共享内存，取景不堵 JS 主线程'],
            ['洗 RAW 底片 / 掰直畸变', 'WASM（LibRaw / Lensfun 等）', '把专业 C++ 摄影算法搬进手机端'],
            ['认出哪儿是人 / 擦小路人', 'ONNX Runtime + MediaPipe', '手机本地 AI 眼睛，不联网省钱，吐出黑白 Mask'],
            ['拖滑块调色 / 虚化 / 液化', 'Skia（GPU Shader）', '调用手机显卡千核并行渲染 1200 万像素，60fps 丝滑'],
            ['换晚霞 / 换衣服大面积重绘', '云端 Qwen-Image 3.0', '本地搞不定才上云，配合幂等键防重复扣费'],
          ],
        },
      ],
      interviewAnswer:
        'Luma 端侧的核心思路是让 JS 只做轻量指挥，所有像素级重计算全移出 JS 主线程：取景用 VisionCamera + Worklets + Nitro 实现副线程零拷贝；RAW 显影和畸变走 WASM 封装的 C++ 摄影库；人物分割、小目标消除靠 ONNX Runtime + MediaPipe 在端侧本地 200ms 左右算出黑白 Mask；实时调色曲线、八色 HSL、液化与蒙版合成全交给 Skia 跑 GPU Shader，拖动滑块时无需重跑模型即可 60fps 丝滑渲染；只有大面积语义重绘才路由到云端 Qwen-Image 3.0，兼顾端侧毫秒体验与云端成本控制。',
    },
    {
      id: '2026-12-26-onnx-tensorrt-selection',
      date: '2026-12-26',
      timeLabel: '13:58 – 14:14',
      title: 'ONNX、ONNX Runtime 与 TensorRT 深度辨析及端侧推理选型',
      domain: 'AI 与 Agent',
      tags: ['ONNX', 'ONNX Runtime', 'TensorRT', 'Core ML', 'llama.cpp', '端侧推理'],
      oneLiner:
        'ONNX 就是 AI 世界的「PDF 标准格式协议」（本身不是模型），彻底把“训练”和“运行”解耦；真正跑模型的是 ONNX Runtime（PDF 阅读器）；TensorRT 是英伟达显卡专属的高速推理编译器，手机端根本用不到！',
      analogy:
        'PyTorch/TensorFlow = Word（用来写/训练模型）；.onnx 文件 = PDF（跨端通用标准图纸）；ONNX Runtime = PDF 阅读器（在手机/电脑/网页加载跑起来）；TensorRT = 英伟达专属高速印刷机（针对某张具体 N 卡深度优化编译）。',
      sections: [
        {
          heading: '1. ONNX 的真正价值：不只是给手机跑小模型！',
          points: [
            '工程上选 ONNX 最大的收益是「好维护」：① 一份 .onnx 文件通吃 iOS / Android / 桌面 / Web，避免维护两套转换脚本和两端结果不对齐的噩梦；② 输入输出协议不变时支持直接替换文件甚至热更新；③ 算法团队与客户端团队彻底解耦。',
            '云端服务器也大量走 PyTorch → ONNX → TensorRT：直接用 PyTorch 上线太慢太费钱（Python 调度啰嗦、每步来回读写显存），而上游训练框架太多，行业统一先导出 ONNX 当翻译桥梁，再交给下游硬件编译器加速。',
          ],
        },
        {
          heading: '2. TensorRT 是什么？英伟达只收 ONNX 吗？',
          points: [
            'TensorRT 是英伟达官方给自家显卡（A100/H100/4090/Jetson）做的推理编译器（只管推理不管训练），靠 3 招把单卡并发吞吐提几倍、大幅打低显卡成本：① 算子融合（把卷积→偏置→激活合并一步算完少搬显存）；② 量化瘦身（FP32 压成 FP16/INT8）；③ 针对当前具体显卡型号自动实测挑最快 CUDA 实现（编出的 .engine 往往绑定具体卡型）。',
            '英伟达并不只收 ONNX：传统常规模型最常用 ONNX → TensorRT；纯 PyTorch 可走 Torch-TensorRT；大模型（LLM）生态常用 TensorRT-LLM 或 vLLM / SGLang 直接读 HuggingFace 原始权重（.safetensors）。',
            '手机端（iPhone/Android）没有英伟达显卡，用不到 TensorRT；手机端干类似硬件加速活的是苹果 Core ML（ANE）、高通 QNN 或跨端 ONNX Runtime / NCNN / MNN。',
          ],
        },
      ],
      tables: [
        {
          title: '手机端本地推理主流方案选型矩阵',
          headers: ['细分场景', '业内最主流方案', '选择原因'],
          rows: [
            ['跨端中小模型（视觉/语音/OCR/向量）', 'ONNX Runtime / ExecuTorch / LiteRT', '生态最全、一份文件双端通用、研发维护最省心'],
            ['只做 iOS / 极度看重苹果体验与体积', 'Core ML', '苹果原生亲儿子，几乎零包体增量，ANE 功耗与性能最优'],
            ['端侧本地大模型（LLM / VLM）', 'llama.cpp (GGUF) / MLX / MNN-LLM', 'GGUF 量化生态统治端侧大模型，比 ONNX 省心很多'],
            ['超大型 App（极度抠包体积与低端机）', 'NCNN / MNN', '纯 C++ 零依赖，包体远小于十几 MB 的 ORT'],
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'ONNX 是专门给手机加载本地小模型的，且英伟达显卡只接收 ONNX？',
          right: 'ONNX 是跨端通用模型格式标准（既用于手机，也广泛用于云端对接 TensorRT）；英伟达也不是只接 ONNX，大模型云端主流直接用 vLLM / SGLang / TensorRT-LLM 吃原始权重。',
        },
      ],
      interviewAnswer:
        'ONNX 本身不是模型，而是把“模型训练”与“多端推理”彻底解耦的通用标准格式协议；移动端真正加载执行的是 ONNX Runtime（底层调 Core ML / NNAPI / QNN 加速）。我们在 Luma 里用 ONNX 跑人像分割等中小模型，核心看重一份文件跨 iOS/Android 通吃、算法客户端解耦且支持热更新的低维护成本；如果未来遇到极抠包体（选 Core ML / NCNN / MNN）或端侧跑大模型（选 llama.cpp GGUF）才会切换。至于云端英伟达显卡加速用的 TensorRT，则是通过算子融合和 FP16/INT8 量化针对具体 GPU 编译高速引擎，手机端不涉及。',
    },
    {
      id: '2026-12-26-kafka-cluster-idempotency',
      date: '2026-12-26',
      timeLabel: '14:25 – 14:45',
      title: 'Kafka 集群原理（3 铁律 + 3 挂 2 容错底线）、幂等与分布式防丢防重公式',
      domain: '后端与并发',
      tags: ['Kafka集群', '分区与副本', 'ISR', '防脑裂', '幂等', 'Local Outbox'],
      oneLiner:
        'Kafka 多台有状态却绝不乱全靠「分区划地盘 + 每分区仅 1 个 Leader 读写 + ISR 同步副本扶正 + 至少 3 台奇数投票防脑裂」；分布式防丢防重终极公式 = 上游失败标记重试（至少发一次）+ 下游唯一 ID 幂等去重！',
      sections: [
        {
          heading: '1. 为什么 Kafka 生产标配至少 3 台，且有状态多台绝不乱？',
          points: [
            '专业队 vs 兼职队：RabbitMQ / RocketMQ / Kafka 是独立软件（RabbitMQ 小项目可 1 台、核心 3 台，压根不依赖 Redis）；BullMQ 寄生 Redis、D1 队列表是兼职队。Kafka 定位是「大流量事件广播平台 + 硬盘录像带」，上生产的前提就是单台扛不住且不能停。',
            '铁律 1（每条车道仅 1 个 Leader 说了算）：外面的读写统统只找 Leader，Follower 小弟严禁私下接单，只老实同步抄作业，同一份数据绝不会两台同时乱写打架。',
            '铁律 2（划地盘包干提速）：把订单拆成车道 0/1/2（Partition），分别由机器 1/2/3 当老大并互为备份，3 台并行读写翻 3 倍，同订单号固定同一车道保序。',
            '铁律 3（ISR 扶正 + 3 台奇数防脑裂）：老大断电后只从一条作业没落下的同步副本集（ISR）里扶正；投票选老大需过半数，2 台断网各 1 票卡死，3 台挂 1 台剩 2 台仍过半继续干活。',
          ],
        },
        {
          heading: '2. 极限考题：3 台机器正好同时挂 2 台且数据没同步完怎么办？',
          points: [
            '3 台集群容错底线就是最多同时挂 1 台！真同时挂 2 台且存活节点数据不全时面临 CAP 二选一：核心业务默认保一致性（宁可暂停写入报警救机，严禁没抄完作业的落后副本上位导致丢数据乱账）；非核心日志才可改配置允许硬顶。',
            '大厂 3 道工程防线：① 跨机房多可用区部署（A/B/C 三个独立电网机房，断电挖断光缆最多挂 1 台）；② 写入配 acks=all（必须等至少 1 个副本落盘才回成功）；③ 更高容灾直接升 5 节点集群（允许同时挂 2 台）。',
          ],
        },
        {
          heading: '3. 幂等 + 分布式防丢防重终极公式 + 多节点连接配置',
          points: [
            '幂等（Idempotency）：同一个请求执行 1 遍和执行 100 遍最终结果完全一样（按电梯幂等，付款不幂等）；实现 3 步：带唯一幂等键 → 干活前查账本 → 做过直接复用旧结果。',
            '分布式防丢防重黄金公式：上游写失败/超时就在主库打标记（本地消息表 Local Outbox），恢复后重试保证「至少投递一次」；下游靠唯一事件 ID 做幂等，多收也不重复算！',
            '多容器不同 IP 怎么配：3 个容器分散在 3 台物理机/机房，用固定域名或 K8s StatefulSet（kafka-0/1/2）互认；后端代码只需把 3 个地址填进 bootstrap.servers，连上任意 1 台即自动拉全集群地图并自动故障切主。',
          ],
        },
      ],
      interviewAnswer:
        'Kafka 多台有状态节点不乱靠的是“分区拆车道、单 Leader 读写、ISR 同步副本扶正、奇数节点过半投票防脑裂”。生产标配 3 节点跨机房部署配合 acks=all 容忍单机故障；极端同时挂 2 台时核心业务宁可短暂拒写保一致性也不允许落后副本上位。整体链路遵循分布式防丢防重终极公式：上游通过失败标记（本地消息表）重试保证至少投递一次，下游通过唯一业务 ID 做幂等去重，既不丢单也不重复记账。',
    },
    {
      id: '2026-12-26-docker-microservices-k8s',
      date: '2026-12-26',
      timeLabel: '14:45 – 14:52',
      title: '容器（Docker）、微服务与 K8s 适用边界',
      domain: '容器与运维',
      tags: ['Docker', '容器隔离', '微服务', 'Docker Compose', 'K8s'],
      oneLiner:
        '容器绝不只是多开端口，而是把大楼隔成自带独立环境、打包即走、锁死 CPU/内存上限的精装单间；Docker Compose 管单机，K8s 管多机集群，不盲目上 K8s 才是真架构能力。',
      sections: [
        {
          heading: '1. 容器 vs 多开端口 vs 微服务',
          points: [
            '裸跑多开端口只是同住大通铺挂不同门牌，会撞上 3 大麻烦：Node/Python 环境版本打架、“在我电脑能跑上线报错”、一个 Worker 内存泄漏拖死整台机器；Docker 容器彻底隔离环境、打包镜像 100% 一致并锁死单间水电上限（CPU/内存）。',
            '1 台服务器可跑多容器，1 个容器内也可开多个端口（如业务口 8080 + 监控口 9090），但生产最佳实践是「1 个容器只跑 1 个核心服务」，方便独立重启与扩容。',
            '微服务 vs 容器：微服务解决“怎么拆业务代码”，容器解决“拆完怎么打包和隔离部署”，天生黄金搭档。',
          ],
        },
        {
          heading: '2. 什么时候适合上 K8s？什么时候千万别上？',
          points: [
            'K8s 干得动而 Compose 干不了的 4 件大事：① 跨多台机器自动调度分配；② 某台机器半夜烧了自动在健康机器拉起复活（自愈）；③ 忙时自动扩容、闲时自动缩容省钱（HPA）；④ 零停机滚动升级与 10 秒一键回滚。',
            '千万别上 K8s：只有 1~2 台服务器、三五个服务、无专职运维、或 Serverless 已搞定（如 Luma 用 Cloudflare）→ 坚决用 Docker Compose + Nginx！',
            '必须上 K8s：机器超 3~5 台、几十上百个容器管不过来、高频发版与弹性高可用要求高、或大企业标准私有化集群交付（优先买云厂商托管 ACK / TKE / EKS）。',
          ],
        },
      ],
      interviewAnswer:
        '容器是进程级隔离的独立运行单元，解决环境冲突、交付一致性和资源限制，与微服务是“业务拆分 + 隔离运行”的搭档，遵循单容器单核心服务最佳实践。编排选型遵循“Compose 管单机、K8s 管多机集群”：小体量坚决用 Docker Compose 保持轻量；当进入多机高可用、十几个微服务高频独立发布、自动故障自愈与弹性扩缩容，或企业级私有化集群交付时，再上云托管 K8s。',
    },
  ],
}
