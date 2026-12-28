import type { ReviewDay } from './types'

export const reviewDay20261228: ReviewDay = {
  date: '2026-12-28',
  weekday: '周一',
  theme: '并发锁彻底通关、AI 全栈后端实操（排障/Review）、LiveKit+ElevenLabs、生产级 RAG 进阶与 CNGDB/CNPerf',
  summary:
    '今天针对 AI 全栈（偏后端）岗位做了系统级压测复习：彻底打通幂等/CAS 乐观锁/悲观锁/Redis 分布式锁并排掉 4 个致命误区；整理了线上排障 SOP、Expand & Contract 零停机改库与 AI 代码 6 步找茬清单；结合 ai-interview 源码核实了 LiveKit 与 ElevenLabs 的真实职责；攻克了生产级 RAG 6 大提效步骤及 80/20 解析法则；最后科普了国产 AI 芯片工具链寒武纪 CNGDB/CNPerf。',
  topics: [
    {
      id: '2026-12-28-locks-idempotency-redis',
      date: '2026-12-28',
      timeLabel: '12:17 – 14:10',
      title: '彻底通关并发控制：幂等 vs CAS 乐观锁 vs 悲观锁 vs Redis 分布式锁（4 大排雷）',
      domain: '后端与并发',
      tags: ['CAS乐观锁', '悲观锁', '幂等', 'Redis分布式锁', 'SET NX EX', '防雪崩'],
      oneLiner:
        '幂等防「同人重复点」，乐观锁/悲观锁防「多人抢改同一行」；调第三方接口绝不能用数据库悲观锁；CAS 不用建新表；Redis 锁是 1 条原子 SET NX EX 占坑牌，1 把仅 100 字节最适合高并发！',
      analogy:
        '按电梯按钮 = 幂等；上厕所先反锁门 = 数据库悲观锁；门口贴版本号纸条交卷对暗号 = CAS 乐观锁；Redis 分布式锁 = 站在大楼前门 0.5ms 拦人的内存保安，数据库 CAS/唯一索引 = 守在金库门口 100% 不乱账的铁门。',
      sections: [
        {
          heading: '1. 今日 4 个高危误区一次性排清',
          points: [
            '排雷 ①（致命红线）：涉及调第三方接口（支付 / AI 模型 / 链上结算）千万不能用数据库悲观锁！外部接口等 2~30 秒会把数据库连接池活活拖爆引发全站雪崩。悲观锁只用于「纯库内、几毫秒完成、冲突极高」的热点行（如资金总账户扣款）。跨三方链路正确写法：1ms 用 CAS 把状态从 pending 改成 processing 占位并释放库 → 不占锁带唯一幂等键调三方 → 回来改终态。',
            '排雷 ②：CAS 乐观锁完全不用单独建状态表！直接在原表加 version 字段（UPDATE ... SET version=version+1 WHERE id=? AND version=?），或单向流转直接白嫖原表 status 字段（WHERE id=? AND status="pending"）。',
            '排雷 ③：Redis 分布式锁不是“先 GET 查再 SET 写两步”（并发会同时穿过），而是 1 条不可拆分的原子命令 SET lock:order:1001 机器A_随机号 NX EX 10；它存的不是订单业务状态，而是几百毫秒用完即删的临时占坑牌。',
            '排雷 ④：Redis 分布式锁最适合高并发且根本吃不满内存！1 把锁仅 ~100 字节且几秒即删，10 万不同订单同时加锁才占 ~10MB（10 万人抢同一商品更只占 1 条 100 字节）；而内存与硬盘并发差 100 倍，越是高并发越要靠 Redis 挡在数据库前。',
          ],
        },
        {
          heading: '2. 总结：什么数据才该放 Redis？（3 条黄金标准）',
          points: [
            '简单轻巧：一行小字、数字、锁、小段热数据 JSON（绝不塞大文件和多表联查）。',
            '追求极致快 / 扛高并发：0.5ms 响应、每秒几万次读写（抢锁、限流计数、热缓存）。',
            '临时可重建：用完即删或几分钟自动过期，真正核心家底始终稳躺在 PostgreSQL 里；高并发核心业务采用「Redis 分布式锁（前门保安）+ 数据库 CAS / 唯一幂等索引（金库铁门）」双保险。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'CAS 乐观锁 SQL & Redis 分布式锁 1 步原子命令',
          language: 'sql',
          code: `-- 1) CAS 乐观锁：原表 version 或直接白嫖 status，看 RowsAffected 是否为 1
UPDATE approvals SET status = 'approved', version = version + 1
WHERE id = 1001 AND version = 3;

UPDATE orders SET status = 'processing'
WHERE id = 1001 AND status = 'pending';

-- 2) Redis 分布式锁：1 条原子命令抢坑（绝不拆成 GET + SET 两步！）
-- SET lock:order:1001 <req_uuid> NX EX 10`,
        },
      ],
      tables: [
        {
          title: '四大机制终极速查表',
          headers: ['机制', '防谁？', '生活比喻', '干活位置与适用边界'],
          rows: [
            ['幂等', '同人连点 / 网络重试', '按电梯按钮', '业务唯一幂等键查重，做过直接复用旧结果'],
            ['CAS 乐观锁', '多人抢改同一行', '门口贴版本号纸条', '数据库硬盘；90% 常规并发 + 三方链路前状态占位'],
            ['数据库悲观锁', '多人抢改同一行', '上厕所反锁门', '数据库硬盘；仅限纯库内几毫秒极高冲突行，严禁包裹外部调用'],
            ['Redis 分布式锁', '多机高并发抢资源', '前门内存保安', '内存（0.5ms、~100B）；挡流量护库，核心业务须配 DB CAS 守底线'],
          ],
        },
      ],
      interviewAnswer:
        '并发治理必须先分清对象：幂等防同人重试，锁防多人抢写。90% 的业务用数据库 CAS 乐观锁（直接复用原表 version 或 status 字段做原子更新）即可；悲观锁严格限制在纯库内几毫秒完成的超高冲突热点行，工程红线是绝不在数据库事务或悲观锁里调第三方接口，跨三方链路一律靠“CAS 状态占位（pending→processing）+ 唯一幂等键”。超高并发场景则在最前面加一层 Redis 分布式锁（单条 SET NX EX 原子抢锁、Lua 核对身份解锁），用前门内存保安挡掉 99% 碰撞，用后端数据库 CAS/唯一索引守住 100% 不乱账底线。',
    },
    {
      id: '2026-12-28-sre-ai-code-review',
      date: '2026-12-28',
      timeLabel: '12:08 – 12:30',
      title: 'AI 全栈后端实操：线上排障 SOP、零停机改库与 AI 代码 6 步 Review 清单',
      domain: '面试实战',
      tags: ['线上排障', 'Expand & Contract', '零停机发版', 'AI代码评审', 'N+1查询', '越权漏洞'],
      oneLiner:
        '线上故障第一铁律是「先止血（回滚/重启/限流），再查根因」；零停机改库严守 Expand & Contract 向后兼容双写；评审 AI 代码按「安全越权 → 并发事务 → 性能炸弹 → 外调超时 → 异常日志 → 边界精度」6 步从上往下扫，90% 隐藏坑当场现形。',
      sections: [
        {
          heading: '1. 线上故障排查标准顺序 & 零停机改库铁律',
          points: [
            '线上排障 5 步 SOP：① 看监控告警与错误日志 → ② docker ps / docker logs 查容器报错与 OOM 重启 → ③ top/htop 看 CPU、free -h 看内存、df -h 看磁盘是否打满 → ④ 查 Nginx 网关日志、后端慢 SQL 与数据库连接池 → ⑤ 优先止血（回滚版本 / 限流降级 / 重启），业务恢复后再深挖根因。',
            '零停机发版与改库（Expand & Contract 模式）：Nginx / K8s 滚动发布与 rollout undo 保证应用平滑切换；数据库表结构变更必须向后兼容——改字段名先加新列、代码兼容双写，待新版本彻底稳定后再在下一次发版删旧列，绝不在单次发版里直接删旧列或改列类型导致回滚炸库！',
          ],
        },
        {
          heading: '2. 现场评审 AI 生成代码：6 步找茬清单（防盲信 Vibe Coding）',
          points: [
            '① 安全与越权：接口是否鉴权？查/改/删 SQL 是否强制带 tenant_id / user_id 防水平越权？有无字符串拼接导致 SQL 注入？有无硬编码密钥？',
            '② 并发与事务：多步写库（扣款 + 改订单 + 写流水）是否包在同一个数据库事务里？状态更新有无 CAS 乐观锁？重复提交有无幂等键？',
            '③ 性能炸弹：有无在 for 循环里查数据库（N+1 查询）？查列表有无 LIMIT 分页（防一次捞 10 万行打爆内存 OOM）？',
            '④ 外部调用容错：调大模型、Telegram 或三方 HTTP 是否设了 Timeout 超时、重试上限和降级？（不设超时会把连接池/线程池拖死！）',
            '⑤ 异常与日志：有无空 try/catch 悄悄吞错？报错是否把表名/堆栈直接吐给前端（信息泄露）？日志是否明文打印密码/Token/手机号？',
            '⑥ 边界与精度：入参有无 Zod/Pydantic 校验？金额或链上结算是否误用浮点数 float（大忌！必须用整数“分”或 Decimal）？空数组、0、负数传进来会不会崩？',
          ],
        },
      ],
      interviewAnswer:
        '面对线上故障，我坚持先止血再查根因：按监控告警 → Docker 日志/状态 → CPU/内存/磁盘基础资源 → 网关与慢 SQL/连接池顺序定位，优先通过回滚或限流恢复服务；数据库变更严格走 Expand & Contract 向后兼容双写，确保任何时候代码回滚都不会炸库。评审 AI 生成代码绝不盲信单测通过，我会固定按安全越权（租户隔离/SQL 注入）、事务并发与幂等、N+1 与分页性能、外调超时重试、异常日志脱敏以及金额 Decimal 精度这 6 条清单逐项审计。',
    },
    {
      id: '2026-12-28-livekit-elevenlabs',
      date: '2026-12-28',
      timeLabel: '14:15 – 14:26',
      title: '源码核实：ai-interview 的 LiveKit 实时语音架构与 ElevenLabs 能力边界',
      domain: 'AI 与 Agent',
      tags: ['LiveKit', 'WebRTC', 'ElevenLabs', 'VAD', 'Turn Detector', 'MiniMax TTS'],
      oneLiner:
        'LiveKit = WebRTC 实时通话会议室 + AI 语音流水线总控台；ElevenLabs 自己有顶级「嘴巴（TTS）」和「耳朵（Scribe STT）」，但不做自研「大脑（LLM）」；核对源码发现 ai-interview 中文实际跑的是阿里云 STT + DashScope LLM + MiniMax TTS。',
      sections: [
        {
          heading: '1. LiveKit 在 ai-interview 里的两大职责（apps/livekit-agent/src/agent.py）',
          points: [
            '底层 WebRTC 实时音视频通路：毫秒级低延迟通话、房间录像/录音（Egress）、180 秒断线热重连（网抖重进接着刚才那道题面）。',
            'AI 语音智能体编排框架（livekit-agents）：常驻 Python Worker 为每个面试房 fork JobProcess，通过 prewarm 预热 Silero VAD（约 300ms 摊销到多次面试），串联 5 环：① VAD + Turn Detector（区分候选人“嗯/呃停顿思考”还是“真说完了”，防抢话且支持随时打断 Interruption）；② STT 语音转文字；③ LLM 大脑思考（开 preemptive_generation 抢跑压低延迟）；④ TTS 流式语音播报；⑤ 全链路指标监控（LLM TTFT 首字延迟、TTS TTFB 首包延迟）。',
          ],
        },
        {
          heading: '2. ElevenLabs 到底能做什么？与仓库真实配置的核对',
          points: [
            'TTS（看家王牌）：全球顶级拟人语音合成与声音克隆，流式延迟极低；STT（可以做）：推出自研 Scribe 语音识别模型支持高精度转写与实时流式；LLM（自己不做）：即便用 ElevenLabs Agents 平台，大脑依然外接 Gemini/OpenAI/Claude 等外部大模型。',
            '⚠️ 源码防踩坑核对：ai-interview 的 pyproject.toml 确实预装了 livekit-plugins-elevenlabs，但 agent.py 当前实际中文面试链路跑的是「阿里云 STT + DashScope（DeepSeek/千问）LLM + MiniMax TTS」——面试别硬吹全链路跑 ElevenLabs 被反问中文口音和国内延迟，直接强调插件化热替换优势！',
          ],
        },
      ],
      interviewAnswer:
        '我们在 ai-interview 里用 LiveKit 做 WebRTC 实时音视频底座和 livekit-agents 语音编排：常驻 Python Worker 预热 Silero VAD，串联 VAD+Turn Detector 防抢话和随时打断、STT、LLM 抢跑生成、TTS 以及 Egress 录像与 180 秒断线热重连，并全链路采集 TTFT/TTFB 指标。最大工程优势是语音组件完全插件化可热替换——海外英文高拟人场景可切 ElevenLabs（它提供顶级 TTS 和 Scribe STT，LLM 外接），而国内中文面试为了韵律自然、低延迟与成本可控，我们线上实际配置的是阿里云 STT + DashScope LLM + MiniMax TTS。',
    },
    {
      id: '2026-12-28-rag-production-80-20',
      date: '2026-12-28',
      timeLabel: '14:42 – 14:50',
      title: '生产级 RAG 知识库进阶：6 大关键提效步骤 & 80/20 解析切片法则',
      domain: 'AI 与 Agent',
      tags: ['RAG进阶', '混合检索', 'BM25', 'Rerank', '父子切片', 'MinerU', '查询改写'],
      oneLiner:
        '生产级 RAG 里向量模型只占 ~15%，真正拉开差距的是解析清洗、父子切片+元数据、查询改写、混合检索+Rerank、引用防幻觉与权限增量治理；且入库解析和切片 80% 靠确定性代码与专用解析器，绝不能全扔给 LLM！',
      sections: [
        {
          heading: '1. 除向量模型和 Evals 外，决定 RAG 上限的 6 个关键步骤',
          points: [
            '① 文档解析与清洗（占 50% 上限）：把双栏 PDF、扫描件、合并单元格 Excel 精准还原成完整 Markdown 表格，去页眉页脚水印。',
            '② 智能切片 + 元数据打标：按标题/段落/完整表格切并留 10%~15% 重叠；采用「父子切片（小块精准匹配、命中后把完整父段落喂大模型）」；打上版本、生效日期、部门与权限元数据过滤过期文档。',
            '③ 查询改写（Query Rewriting）：检索前用便宜小模型做多轮指代消解（把“那它发德国怎么算”补全成“A100 型号发德国的运费和清关费用标准”），召回率暴涨。',
            '④ 混合检索 + Rerank 精排（性价比最高提分神器）：向量语义检索 + BM25 关键词全文检索（精准抠 SKU 编号/报错码/专有名词）两路粗召回 Top 20~30 → BGE/Qwen Reranker 精排挑 Top 3~5 喂大模型，既提准又省 Token。',
            '⑤ 生成强约束 + Citations：Prompt 规定资料未提即明确拒答，强制附带原文来源引用方便业务核对。',
            '⑥ 增量更新治理 + Fail-Closed 权限隔离：文档更新时按 ID 精准删旧切片换新；查库过滤强制拼租户/角色权限，绝不让普通员工搜出 HR 薪资表。',
          ],
        },
        {
          heading: '2. ⚠️ 重点纠偏：解析清洗和切片打标都是 LLM 做的吗？',
          points: [
            '绝对不是！全扔给 LLM 有三大致命伤：太烧钱太慢、纯文本 LLM 看不懂 PDF 排版截图表格、且 LLM 管不住嘴可能悄悄篡改合同金额和条款！',
            '生产 80/20 黄金法则：常规 Office/纯文字 PDF 用确定性代码库（PyMuPDF/python-docx/openpyxl）0 成本解析；复杂排版/扫描表格用专用版面引擎 MinerU / Docling / OCR 或视觉模型（Qwen-VL）；父子切片 100% 纯代码、语义切片靠 Embedding 相似度断点；硬标签（tenant_id/角色/版本/生效时间）100% 业务代码写入，只有摘要和分类等软标签才用便宜小 LLM 辅助。',
          ],
        },
      ],
      pitfalls: [
        {
          wrong: '高质量文档解析清洗（保表格）和语义/父子切片加元数据打标，这两步不都是让 LLM 做的吗？',
          right: '80% 靠确定性代码规则 + 专用解析器（PyMuPDF / MinerU / Docling / OCR），保证快、便宜、100% 忠于原文不篡改数字；硬权限标签 100% 代码直接塞，只有复杂版面动用视觉模型、软标签摘要才用便宜小 LLM！',
        },
      ],
      interviewAnswer:
        '做好生产级 RAG，向量模型只是 15% 的基础，真正拉开准确率差距的是六件事：高质量解析清洗保表格 → 父子切片加元数据 → 多轮查询改写 → 向量加 BM25 混合检索配 Rerank 精排 → Prompt 强约束带原文引用防幻觉 → 增量删旧更新与 Fail-Closed 权限隔离。而且入库预处理严格坚持“能用代码和专用引擎解决的绝不滥用 LLM”：常规解析、父子切片和硬权限元数据 100% 走确定性代码与 MinerU/Docling 等专用解析器，既省成本又杜绝大模型篡改原文条款，只在复杂扫描表格和软标签摘要上引入轻量模型。',
    },
    {
      id: '2026-12-28-cngdb-cnperf',
      date: '2026-12-28',
      timeLabel: '15:05 – 15:07',
      title: '国产 AI 芯片工具链科普：寒武纪 CNGDB 与 CNPerf 是什么意思',
      domain: '容器与运维',
      tags: ['CNGDB', 'CNPerf', '芯片工具链', 'Debugger', 'Profiler', 'CUDA生态'],
      oneLiner:
        'CNGDB（对标英伟达 cuda-gdb）是异构芯片设备端调试器，CNPerf（对标英伟达 Nsight）是全链路性能剖析器；问这句话说明对方是 AI 芯片基础软件 DevTools 团队，重点摸底 C/C++ 底层调试与性能采集经验。',
      sections: [
        {
          heading: '1. 字面意思与行业对标',
          points: [
            'CNGDB（异构调试器，对标 NVIDIA cuda-gdb / AMD rocgdb）：普通 GDB 只能调试 CPU；CNGDB 基于 GDB/LLDB 改造，让开发者能在芯片设备端（Kernel 算子代码）打断点、单步执行、查寄存器和片上内存、排查算子跑飞/访存越界/芯片挂死（Hang）。核心技术栈：GDB/LLDB 架构、ELF/DWARF 调试信息、ptrace、通过驱动读写硬件调试寄存器。',
            'CNPerf（性能剖析工具，对标 Nsight Systems / Compute / nvprof）：采集 CPU 到芯片的异步调度时间线（Timeline）、每个算子耗时、硬件性能计数器（PMU：计算单元利用率、显存带宽、Cache 命中率）以定位性能瓶颈。核心技术栈：Runtime/Driver API 劫持插桩（LD_PRELOAD/Hook/Callback）、低开销 Ring Buffer 采集、PMU 采样、导出 Perfetto / Chrome Trace 可视化。',
          ],
        },
        {
          heading: '2. 对方潜台词与应对策略',
          points: [
            '业务定位：不是 AI 算法岗，也不是 TVM/MLIR 编译器岗，而是芯片工具链里的 DevTools（Debugger & Profiler）。',
            '没直接做过芯片工具也不用慌：市面上真做过国产芯片 Debugger/Profiler 的人极少，沟通时重点往相通的底层系统能力（Linux C/C++、ELF/DWARF、动态库 Hook 插桩、高并发低开销采集、Linux perf / eBPF 或全链路 Tracing 经验）上靠。',
          ],
        },
      ],
      interviewAnswer:
        'CNGDB 和 CNPerf 是寒武纪软件栈里对标英伟达 cuda-gdb 和 Nsight 的两大核心 DevTools——前者解决异构芯片设备端算子断点、寄存器与挂死调试，后者负责全链路时间线、算子耗时与硬件 PMU 性能瓶颈剖析。如果没直接做过芯片专用版，可以坦诚说明并迁移到相通的底层系统能力（ELF/DWARF、API Hook 插桩、低开销采集、Tracing 与可视化链路分析）。',
    },
  ],
}
