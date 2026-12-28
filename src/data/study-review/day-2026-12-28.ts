import type { ReviewDay } from './types'

export const reviewDay20261228: ReviewDay = {
  date: '2026-12-28',
  weekday: '周一',
  theme: '并发锁 4 大排雷、线上排障/AI Review、LiveKit+ElevenLabs、RAG 80/20 法则与 CNGDB',
  summary: '攻克高并发锁与防重红线、SRE 排障与代码找茬、实时语音源码核对、生产 RAG 与芯片工具链。',
  topics: [
    {
      id: '2026-12-28-locks-idempotency-redis',
      date: '2026-12-28',
      timeLabel: '12:17',
      title: '并发控制通关：幂等 vs CAS 乐观锁 vs 悲观锁 vs Redis 分布式锁',
      domain: '后端与并发',
      tags: ['CAS乐观锁', '悲观锁', '幂等', 'Redis分布式锁', 'SET NX EX'],
      oneLiner: '幂等防「同人连点」，锁防「多人抢写」；跨三方接口禁悲观锁、CAS 不新建表、Redis 锁 100 字节最适合高并发！',
      analogy: '按电梯 = 幂等；反锁厕所门 = 悲观锁；交卷对版本号纸条 = CAS；Redis 锁 = 前门内存保安，DB CAS = 金库铁门。',
      sections: [
        {
          heading: '4 大高危排雷一次记死',
          points: [
            '红线 ① 调三方禁悲观锁：等外部支付/AI 接口 2~30s 会拖爆数据库连接池；跨三方一律「1ms CAS 状态占位（pending→processing）+ 唯一幂等键」。',
            '红线 ② 悲观锁唯一适用处：纯库内、几毫秒结束且冲突极高的热点行（如资金总账户扣款）。',
            '红线 ③ CAS 不用新建表：原表加 version 字段，或单向状态直接白嫖原表 status 字段。',
            '红线 ④ Redis 锁不是先查再写、且绝不爆内存：单条原子 SET lock:id <uuid> NX EX 10，1 把仅 ~100B 几秒即删（10 万并发才 10MB），最适合高并发挡前门 + DB CAS 守底线。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'CAS 乐观锁 SQL & Redis 原子抢锁',
          language: 'sql',
          code: `-- 原表 version 或白嫖 status，看 RowsAffected == 1
UPDATE orders SET status = 'processing' WHERE id = 1001 AND status = 'pending';

-- Redis 1 步原子抢坑（绝不拆 GET + SET）
-- SET lock:order:1001 <req_uuid> NX EX 10`,
        },
      ],
      tables: [
        {
          title: '四大并发控制速查',
          headers: ['机制', '防谁', '位置', '核心边界'],
          rows: [
            ['幂等', '同人重试', '业务/DB', '唯一幂等键查重，做过直接返旧结果'],
            ['CAS 乐观锁', '多人抢写', '数据库', '90% 常规并发 + 三方链路前状态占位'],
            ['悲观锁', '多人抢写', '数据库', '仅限纯库内毫秒级热点行，禁包外部调用'],
            ['Redis 分布式锁', '高并发抢资源', '内存', '0.5ms 挡流量护库，核心业务须配 DB CAS'],
          ],
        },
      ],
      interviewPoints: [
        '分界：幂等防同人重试，锁防多人抢写；90% 业务首选 CAS（原表 version 或 status，不用新建表）。',
        '红线：严禁在数据库事务/悲观锁内调第三方接口防连接池雪崩，跨三方靠 CAS 状态占位 + 唯一幂等键。',
        '高并发双保险：前门 Redis 原子锁（SET NX EX + Lua 验身份删锁）挡 99% 流量，后门数据库 CAS/唯一索引保 100% 不乱账。',
      ],
    },
    {
      id: '2026-12-28-sre-ai-code-review',
      date: '2026-12-28',
      timeLabel: '12:08',
      title: '后端实操：线上排障 SOP、零停机改库与 AI 代码 6 步找茬',
      domain: '面试实战',
      tags: ['线上排障', 'Expand & Contract', 'AI代码评审', 'N+1查询', '越权'],
      oneLiner: '故障第一铁律「先止血再查根因」；改库必走 Expand & Contract 双写兼容；审 AI 代码固定扫 6 项防盲信。',
      sections: [
        {
          heading: '线上排障与零停机变更',
          points: [
            '排障 5 步：监控告警 → docker ps/logs → top/free -h/df -h → Nginx 与慢 SQL/连接池 → 先止血（回滚/限流）再查根因。',
            '零停机改库（Expand & Contract）：先加新列兼容双写，待新版本稳住后下次发版再删旧列，绝不单次直接删列导致回滚炸库。',
          ],
        },
        {
          heading: 'AI 代码 Review 6 步找茬清单',
          points: [
            '1. 安全越权：鉴权、查改删是否带 tenant_id/user_id、SQL 注入、硬编码密钥。',
            '2. 并发事务：多步写库是否包事务、有无 CAS 锁与幂等键。',
            '3. 性能炸弹：for 循环查库（N+1）、列表缺 LIMIT 分页防 OOM。',
            '4. 外调容错：调大模型/三方 HTTP 是否设 Timeout、重试上限与降级。',
            '5. 异常日志：禁空 try/catch 吞错、禁吐堆栈给前端、禁明文打敏感日志。',
            '6. 边界精度：Schema 校验（Zod/Pydantic）、金额禁 float（用整数分或 Decimal）。',
          ],
        },
      ],
      interviewPoints: [
        '排障：先止血（回滚/限流）再追根因，按监控 → 容器日志 → 资源水位 → 网关与慢 SQL 排查。',
        '发版：数据库变更严守 Expand & Contract 向后兼容双写，保证随时回滚不炸库。',
        '审 AI 代码：固定核查越权注入、事务幂等、N+1/分页、外调超时、异常脱敏和金额 Decimal 精度 6 项。',
      ],
    },
    {
      id: '2026-12-28-livekit-elevenlabs',
      date: '2026-12-28',
      timeLabel: '14:15',
      title: '源码核实：LiveKit 语音面试架构与 ElevenLabs 能力边界',
      domain: 'AI 与 Agent',
      tags: ['LiveKit', 'WebRTC', 'ElevenLabs', 'VAD', 'MiniMax TTS'],
      oneLiner: 'LiveKit 管 WebRTC 房间与听/想/说流水线；ElevenLabs 有顶级 TTS 和 Scribe STT 但不做 LLM；中文线实际用阿里云 + DashScope + MiniMax。',
      sections: [
        {
          heading: '核心架构与源码核对',
          points: [
            'LiveKit 双职责：WebRTC 低延迟通话 + Egress 录像 + 180s 热重连；livekit-agents Python Worker 预热 Silero VAD 编排对话流。',
            '语音流水线：VAD + Turn Detector（识别“嗯/呃”防抢话 + 支持打断）→ STT → LLM（抢跑生成压延迟）→ TTS + TTFT/TTFB 监控。',
            'ElevenLabs 边界：顶级拟人 TTS + 自研 Scribe STT，但无自研 LLM（大脑外接主流大模型）。',
            '真实配置防露馅：仓库预装 ElevenLabs 插件供英文场景，实际中文链路跑「阿里云 STT + DashScope LLM + MiniMax TTS」，主打插件化热替换。',
          ],
        },
      ],
      interviewPoints: [
        'LiveKit 职责：WebRTC 实时通话、录像和 180s 热重连，配合 Python Worker 预热 Silero VAD 串联断句打断、STT/LLM 抢跑/TTS 与延迟指标。',
        '插件热替换：海外英文可切 ElevenLabs（TTS + Scribe STT），国内中文为了韵律、延迟和成本实际配阿里云 STT + DashScope + MiniMax TTS。',
      ],
    },
    {
      id: '2026-12-28-rag-production-80-20',
      date: '2026-12-28',
      timeLabel: '14:42',
      title: '生产级 RAG 6 大提效步骤 & 80/20 解析切片法则',
      domain: 'AI 与 Agent',
      tags: ['RAG进阶', 'BM25', 'Rerank', '父子切片', 'MinerU', '查询改写'],
      oneLiner: '向量模型只占 ~15% 效果；解析与切片 80% 靠确定性代码和专用解析器（快、省钱、不篡改原文），绝不全扔给 LLM！',
      sections: [
        {
          heading: '拉开准确率差距的 6 个关键步骤',
          points: [
            '1. 解析清洗（占 50% 上限）：还原双栏 PDF/合并表格为 Markdown，清页眉水印。',
            '2. 父子切片 + 元数据：小块精准搜、命中喂完整父段；挂版本/部门/权限滤掉旧文档。',
            '3. 查询改写：检索前小模型做多轮指代消解补全主语。',
            '4. 混合检索 + Rerank（最高性价比）：向量 + BM25（抓型号/报错码）粗召 20~30 条 → Reranker 精排 Top 3~5。',
            '5. 引用防幻觉：Prompt 强约束无资料即拒答 + 强制带 Citations 原文出处。',
            '6. 增量更新 + Fail-Closed 权限：按文档 ID 删旧换新，查库强制拼租户/角色过滤防越权。',
          ],
        },
        {
          heading: '80/20 入库预处理分工',
          points: [
            '80% 确定性代码与专用引擎：PyMuPDF/openpyxl 解析常规文件，MinerU/Docling/OCR/Qwen-VL 处理复杂表格，纯代码父子切片，业务代码写死硬权限标签。',
            '20% 轻量模型：Embedding 算语义断点，便宜小 LLM 仅补充摘要与分类软标签（防大模型篡改合同金额条款）。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: '文档解析清洗、父子切片和元数据打标不都是 LLM 做的吗？',
          right: '80% 靠确定性代码和专用解析器（快、便宜、不篡改原文金额），硬权限标签 100% 代码写，只有复杂版面和软标签才动用轻量模型。',
        },
      ],
      interviewPoints: [
        '六步提效：高质量解析保表格 → 父子切片加元数据 → 查询改写 → 向量+BM25 混合检索配 Rerank → Citations 防幻觉 → 增量更新加权限隔离。',
        '成本与保真：入库 80% 靠代码和 MinerU/Docling 等专用解析器，硬标签 100% 代码写入，绝不滥用 LLM 篡改原文。',
      ],
    },
    {
      id: '2026-12-28-cngdb-cnperf',
      date: '2026-12-28',
      timeLabel: '15:05',
      title: '国产 AI 芯片工具链：寒武纪 CNGDB 与 CNPerf',
      domain: '容器与运维',
      tags: ['CNGDB', 'CNPerf', 'cuda-gdb', 'Nsight', 'DevTools'],
      oneLiner: 'CNGDB（对标 cuda-gdb）管异构芯片算子调试，CNPerf（对标 Nsight）管全链路性能剖析，属于芯片基础软件 DevTools。',
      sections: [
        {
          heading: '核心定位与考察点',
          points: [
            'CNGDB（调试器）：基于 GDB/LLDB 改造，设备端 Kernel 打断点、查寄存器与片上内存、排挂死（ELF/DWARF/ptrace/驱动）。',
            'CNPerf（剖析器）：采 CPU→芯片异步时间线、算子耗时与硬件 PMU 指标（API Hook 插桩/Ring Buffer/Perfetto 可视化）。',
            '面试应答：不是算法也不是编译器；没直接做过芯片版可大方对齐相通的底层经验（Linux C/C++、Hook 插桩、Tracing 与性能采集）。',
          ],
        },
      ],
      interviewPoints: [
        '定位：对标英伟达 cuda-gdb 与 Nsight 的国产 AI 芯片 DevTools，分别管异构算子调试和全链路 PMU 性能剖析。',
        '迁移：底层原理与 Linux C/C++、ELF/DWARF、动态 Hook 插桩和低开销 Tracing 采集高度相通。',
      ],
    },
  ],
}
