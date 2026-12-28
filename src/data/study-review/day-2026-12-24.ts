import type { ReviewDay } from './types'

export const reviewDay20261224: ReviewDay = {
  date: '2026-12-24',
  weekday: '周四',
  theme: '多人实时协同架构、串行锁 + Go CAS、SSE 多路复用与多维表格并发',
  summary:
    '围绕极光 PM 的两大核心协同场景展开深挖：一是富文本协同文档（Tiptap + Yjs + Hocuspocus）如何通过 debounce:0 + 文档级串行锁 + Go CAS 做到零丢字与防幻影保存；二是多维表格为何选择「HTTP 写 + 单向 SSE 多路复用推」读写分离架构，以及同格并发的 3 层工程解法。',
  topics: [
    {
      id: '2026-12-24-yjs-hocuspocus-ws',
      date: '2026-12-24',
      timeLabel: '17:06 – 17:35',
      title: '富文本多人协同：Tiptap + Yjs + Hocuspocus 与 WebSocket 的本质区别',
      domain: '后端与并发',
      tags: ['Yjs', 'CRDT', 'Hocuspocus', 'WebSocket', 'Tiptap'],
      oneLiner:
        'Tiptap 是黑板粉笔、Yjs（CRDT）是绝不打架的合并大脑、Hocuspocus 是建在 WebSocket 电话线之上的协同专业总台——它和 WebSocket 是「精装房 vs 地基」的关系，不是二选一。',
      analogy:
        '把多人写文档想象成“多人在线写黑板报”：WebSocket 只是电信局拉来的一条双向电话线；Hocuspocus 是在这条线上建好的专业协同总台（自带房间隔离、Yjs 增量补差、在线光标 Awareness、鉴权和落库钩子）。',
      sections: [
        {
          heading: '1. 三人小队的完整协同闭环',
          points: [
            '进房间：浏览器拿 Go 后端签发的短期加密票据（connectionTicket，AES-256-GCM）连上 Hocuspocus 网关完成鉴权。',
            '打字合并：Tiptap 3 负责富文本 UI 与操作捕获；Yjs 基于 CRDT（无冲突复制数据类型）给文档里每个字符编唯一逻辑坐标，张三在第 1 行加字、李四在第 5 行删字、王五断网半小时重连，数学算法都能自动收敛出完全一致的结果，无需人工解冲突。',
            '广播与存盘：Hocuspocus 通过 WebSocket 毫秒级广播 Yjs 二进制增量补丁、同步每个人光标停在哪一行（Awareness），并触发自定义钩子把合并状态交给 Go 后端落库。',
          ],
        },
        {
          heading: '2. 为什么不直接用裸 WebSocket 从零手写？',
          points: [
            '裸 WebSocket 完全不懂文档协同，只提供“连接、发消息、收消息、断开” 4 个动作；自己写必须重造房间隔离、Yjs 增量同步状态机、断线重连补差、协同光标广播、内存回收与 Redis 多节点扩展，极易出现内存泄漏与同步 Bug。',
            '采用 Hocuspocus 复用成熟协同协议层，可以把研发精力集中在企业级安全与强一致改造上：短期加密票据鉴权、逐次 update 权限复验、关闭默认防抖走文档级串行锁，再对接 Go CAS 原子落库。',
          ],
        },
      ],
      tables: [
        {
          title: 'WebSocket vs Hocuspocus 核心对比',
          headers: ['对比维度', 'WebSocket', 'Hocuspocus'],
          rows: [
            ['本质定位', '浏览器与服务器之间的底层双向通信协议（地基）', '基于 WebSocket 为 Yjs + Tiptap 打造的协同后端框架（精装房）'],
            ['懂不懂协同', '完全不懂，只传字符串和二进制字节', '原生理解 Y.Doc、增量补丁同步、协同光标 Awareness'],
            ['开箱能力', '只有连接/收发/断开 4 个基础动作', '自带房间管理、断线增量补发、鉴权钩子、落库钩子、防抖控制、Redis 集群扩展'],
          ],
        },
      ],
      interviewAnswer:
        '我们用 Tiptap 3 做编辑器外壳，底层接 Yjs（基于 CRDT 算法）解决多人同时编辑和弱网重连的自动合并冲突，服务端用 Hocuspocus 做 WebSocket 协同网关负责实时广播、光标同步与鉴权。不直接用裸 WebSocket 手写是因为协同状态机、断线补差和内存回收复杂度极高；用 Hocuspocus 让我们把核心精力放在企业级安全与强一致改造上——AES-256-GCM 短期票据鉴权、逐次 update 权限复验、debounce 设为 0 配合文档级串行锁和 Go CAS 原子落库，彻底杜绝幻影保存。',
    },
    {
      id: '2026-12-24-serial-lock-go-cas',
      date: '2026-12-24',
      timeLabel: '17:46 – 18:25',
      title: '零丢字双保险：debounce:0 + 文档级串行锁 + Go CAS 原子落库',
      domain: '后端与并发',
      tags: ['文档级串行锁', 'CAS乐观锁', 'debounce:0', 'durable_commit', '防幻影保存'],
      oneLiner:
        '文档级串行锁管「平时的效率与秩序」（防止自己和自己 CAS 撞车、打爆库），Go CAS 管「分布式极端事故的底线」（跨实例、滚动发版、MCP/Agent 并发修改下绝不旧覆盖新），再靠 durable_commit 彻底消灭幻影保存。',
      analogy:
        '文档级串行锁像给每篇文档单独开一条“单车道收费站”——同一篇文档排队依次过，不同文档互不阻塞；Go CAS 像写数据库前“对暗号”，只有当前版本号和预期完全一致才允许写入。',
      sections: [
        {
          heading: '1. 为什么必须把 debounce 设为 0，且自写文档级串行锁？',
          points: [
            'Hocuspocus 默认靠 2 秒防抖（debounce）攒批省库压，但这 2 秒内一旦服务崩了字就丢了（用户看到“已保存”刷新全没，即「幻影保存」）。',
            '把 debounce 设为 0 后，0.1 秒内连敲“你 → 好 → 吗”会并发发出 3 个保存请求，不加串行锁立刻触发 3 场灾难：① 3 个请求都带旧版本号 v10，第 1 个升到 v11 后剩下 2 个全 CAS 报错（自己打自己）；② 无 CAS 时慢请求后到会把新内容覆盖倒退；③ 10 人同编把数据库同一行写锁和连接池打爆。',
            '文档级串行锁按 documentId 维护轻量异步队列：同文档同一时刻只有 1 个落库请求在飞，等拿到最新版本号与 durable_commit 后，把期间 Yjs 内存里新合并的改动打包发下一轮；跨文档完全并发，不影响整体吞吐。',
          ],
        },
        {
          heading: '2. 为什么只有串行锁不够，必须再配 Go Authority CAS？',
          points: [
            '串行锁只是跑在单台 Hocuspocus 内存里的排队队列，遇到以下真实生产情况会立刻失效：① 多实例扩容或滚动发版时新老节点同时写同一文档；② AI Agent 通过 MCP/CLI 或后台定时任务同时修改同一文档；③ 网络抖动导致超时重试的老请求晚到。',
            'Go 后端在 PostgreSQL 里执行不可拆分的原子 SQL：WHERE id = ? AND version = old_version。看数据库返回受影响行数 RowsAffected：返回 1 说明暗号对上、版本加 1 成功；返回 0 说明已被他人先改，直接拒绝绝不覆盖！',
            '闭环防幻影保存：前端绝不自己亮“已保存”，必须等 Go 落盘成功回传 durable_commit 状态向量才亮绿灯；一旦遇到那 1% 的跨节点冲突或鉴权失效，前端立刻销毁写脏的本地 Y.Doc，从 Go 重载最新权威快照。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'PostgreSQL 原子 CAS 落库核心 SQL',
          language: 'sql',
          code: `-- 只有当前版本号与预期完全一致才更新并递增版本，一步原子完成
UPDATE documents
SET yjs_state = $1, version = version + 1, updated_at = NOW()
WHERE id = $2 AND version = $3;

-- Go 判断 RowsAffected：
--   == 1 -> 落库成功，返回最新 version + durable_commit 给前端
--   == 0 -> 发生跨节点/并发冲突，拒绝覆盖，触发权威快照重载`,
        },
      ],
      tables: [
        {
          title: '缺一不可：单层 vs 双保险对比',
          headers: ['方案', '实际后果'],
          rows: [
            ['只有 Go CAS，没有文档级串行锁', '安全但会撞死：高频打字并发发 30 个同版本请求，29 个全 CAS 报错重试，体验极差'],
            ['只有文档级串行锁，没有 Go CAS', '快但不安全：多实例扩容、滚动发版、MCP/CLI 并发改写或老包迟到会静默覆盖丢数据'],
            ['文档级串行锁 + Go CAS 双保险', '串行锁消掉 99% 单机自冲突与写放大，Go CAS 锁死 1% 分布式极端一致性底线'],
          ],
        },
      ],
      interviewAnswer:
        '文档级串行锁和 Go CAS 是一个分层互补的双层防线。因为我们为杜绝丢字把 Hocuspocus 默认 debounce 设为了 0，上层按 documentId 维护异步串行锁，把单节点内同一文档的高频写入排队合并，避免自己和自己频繁 CAS 冲突、防止写放大打爆数据库，同时跨文档完全并发；下层 Go Authority 在 PostgreSQL 做带版本号条件的原子 CAS 更新，兜底解决单机内存锁防不住的多实例并发、滚动发布、网络乱序重发以及 MCP/Agent 外部写入冲突，配合 durable_commit 确认机制确保企业级文档绝对不丢字、不假保存。',
    },
    {
      id: '2026-12-24-sse-multiplexing',
      date: '2026-12-24',
      timeLabel: '18:28 – 18:35',
      title: 'SSE（Server-Sent Events）原理与多路复用、并发流上限治理',
      domain: '后端与并发',
      tags: ['SSE', '多路复用', 'EventSource', 'HTTP/1.1', '并发流治理'],
      oneLiner:
        'SSE 就是服务器给浏览器接一根「永远不挂断的 HTTP 单向水龙头」；SSE 多路复用的核心恰恰不是开多条连接，而是整个工作台只维护唯一 1 条常驻 SSE 长连接，切 Sheet 时发轻量 HTTP 换台订阅！',
      analogy:
        '像家里拉有线电视：只拉 1 根网线（唯一 1 条 SSE 长连接），切换 Sheet 就像按遥控器换台（发一个用完即走的普通 HTTP POST 告诉后端改订阅 sheetId），电视信号继续顺着同一根线带频道标签传过来。',
      sections: [
        {
          heading: '1. SSE 底层长什么样？为什么 AI 与看板偏爱它？',
          points: [
            '本质就是一次“永不挂断”的普通 HTTP 请求：后端在响应头返回 Content-Type: text/event-stream，之后不断往这条管道里按纯文本块写 event: row_updated + data: {...}。',
            '3 大工程优势：① 极其轻量，天然兼容公司现有 Nginx、网关、登录 Cookie、负载均衡，不像 WebSocket 动辄要改代理或被企业防火墙拦截；② 浏览器原生 EventSource 自带断线自动重连，还能带 Last-Event-ID 让后端补发断网漏掉的消息；③ 天然贴合 AI 流式吐字、多维表格广播这类“服务端单向推为主”的业务。',
            '2 个小短板：① 只能服务端向浏览器单向推送（客户端发指令要另走普通 HTTP）；② 在 HTTP/1.1 下浏览器对同域名最多只允许 6 条并发连接（HTTP/2 可到 100+，但私有化部署环境不可控，必须在应用层治理）。',
          ],
        },
        {
          heading: '2. 既然只开 1 条，为什么还要做「并发流数量上限治理」？',
          points: [
            '就算单个网页标签页只维护 1 条 SSE，用户现实中经常在 Chrome 一口气打开 8 个极光 PM 标签页（或同时开表格 SSE + AI 对话 SSE），很快就会撞上同域 6 连接上限导致页面所有普通按钮转圈卡死，服务端也会被僵尸连接耗尽。',
            '并发流上限治理：对单用户/会话限制同时存活的 SSE 连接总数上限，超限时自动淘汰最早不活跃的僵尸连接或平滑降级，保住浏览器响应和后端资源。',
          ],
        },
      ],
      tables: [
        {
          title: 'HTTP vs SSE vs WebSocket 三兄弟对比',
          headers: ['技术', '生活比喻', '通信方向', '典型业务场景'],
          rows: [
            ['普通 HTTP', '一问一答发短信', '一问一答立即挂断', '登录、提交表单、查列表、多维表格写单元格'],
            ['SSE', '听广播 / 接单向水龙头', '单向（服务端 → 浏览器）', 'AI 打字机流式输出、多维表格增量刷新、股市行情、站内通知'],
            ['WebSocket', '打电话 / 微信语音', '全双工双向随时互发', '多人富文本协同（Yjs）、聊天室、在线对战'],
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'SSE 多路复用是不是同时开多个连接，切 Sheet 时不停告诉后端切换到哪张表了？',
          right: '刚好相反！核心亮点恰恰是把多条连接合并成「唯一 1 条常驻 SSE 连接」；切 Sheet 不断连、不销毁顶栏与页签，只发一个轻量普通 HTTP POST 变更订阅的 sheetId，后端通过同一条 SSE 按 sheetId 贴标签推送，连接开销直降 80%+。',
        },
      ],
      interviewAnswer:
        'SSE 是基于普通 HTTP 的服务端单向长连接推送技术，天然穿透代理与防火墙、自带断线重连和 Last-Event-ID 补发。为了规避 HTTP/1.1 同域 6 连接限制和切表重连开销，我们在工作台最外层只保活唯一 1 条 SSE 多路复用通道：切 Sheet 时不断连，只发轻量 HTTP 请求通知后端变更当前订阅的 sheetId，后端在同一通道内按 sheetId 和事件类型带标签推送、前端分发给对应视图；同时对单用户多标签页场景做了并发流上限治理，防僵尸连接打爆浏览器和服务端。',
    },
    {
      id: '2026-12-24-bitable-concurrency',
      date: '2026-12-24',
      timeLabel: '18:38 – 18:48',
      title: '多维表格为何用「HTTP 写 + SSE 推」读写分离？同格并发 3 层解法',
      domain: '后端与并发',
      tags: ['多维表格', '读写分离', '并发冲突', 'Presence', '409 Conflict'],
      oneLiner:
        '多人实时协同 ≠ 读写必须塞同一条 WebSocket！多维表格采用「HTTP 写 + 单向 SSE 推」的通信读写分离，既享受完整 HTTP 鉴权/审计/MCP 复用，又用 3 层防线优雅解决同格并发。',
      sections: [
        {
          heading: '1. 为什么富文本用 WebSocket + Yjs，而多维表格用 HTTP + SSE？',
          points: [
            '编辑频次与数据结构截然不同：富文本是每秒敲 8 个字的高频字符级连续合并；多维表格是低频离散的结构化单元格修改（改状态、改金额、拖看板）。',
            '业务重量完全不同：改一个表格单元格要过 Access Catalog 字段级权限校验（Fail-Closed）、触发审批工作流、发飞书通知、写审计日志，而且还要让 AI Agent（MCP / CLI）直接复用同一套写接口！走普通 HTTP 可以 100% 白嫖成熟后端中间件并给出精确报错；实时广播本就是单向需求，用 SSE 多路复用最稳最省。',
          ],
        },
        {
          heading: '2. 两个人同时改同一个单元格怎么办？（3 层工程解法）',
          points: [
            '核心常识：富文本两人写字能拼成一句话，但单元格里张三把预算改成 5000、李四改成 8000，绝对不能 CRDT 拼成 508000！单元格是原子值，换了 WebSocket 也必须靠后端权威裁决。',
            '第一层（交互防撞）：SSE 推送在线协同焦点状态（Presence），谁点进哪一格正在编辑，别人屏幕立刻亮头像高亮框，先从产品交互层消灭 95% 撞车。',
            '第二层（字段级增量写）：HTTP 写接口按单元格/字段粒度发 PATCH（如只传 { status: "已完成" }），绝不传整行覆盖，两人改同一行的不同列天然互不干扰。',
            '第三层（同格权威裁决）：每条记录/单元格维护权威递增版本号。普通字段走服务端权威顺序（LWW）+ SSE 广播最新版本号统一视图；高敏感字段走 HTTP 带 baseVersion 的 CAS 乐观锁，后到者撞上冲突直接由 HTTP 返回 409 Conflict，前端精准弹窗提示操作人“刚被张三改为 5000，是否覆盖”。',
          ],
        },
      ],
      interviewAnswer:
        '我们按业务特征做架构选型分层而不是一刀切全上 WebSocket：富文本高频字符级合并必须用 WebSocket + Hocuspocus；多维表格是结构化离散写且挂载了字段权限、审批流、审计与 MCP 复用，所以采用「HTTP 写 + 单向 SSE 推」的读写分离协同。针对同格并发，因为单元格是不可拼接的原子值，我们分三层解：一靠 SSE 焦点指示（Presence）交互防撞；二靠字段级增量 PATCH 让同行不同列天然不冲突；三靠版本号权威裁决——普通字段服务端定序加 SSE 广播，高敏感字段带 baseVersion 走 CAS 乐观锁，冲突由 HTTP 直接返 409 Conflict 精准提示操作人。',
    },
  ],
}
