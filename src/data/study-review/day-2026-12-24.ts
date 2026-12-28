import type { ReviewDay } from './types'

export const reviewDay20261224: ReviewDay = {
  date: '2026-12-24',
  weekday: '周四',
  theme: '多人协同文档、串行锁 + Go CAS、SSE 多路复用与多维表格并发',
  summary: '极光 PM 两大核心协同：富文本零丢字落库 + 多维表格 HTTP/SSE 读写分离。',
  topics: [
    {
      id: '2026-12-24-yjs-hocuspocus-ws',
      date: '2026-12-24',
      timeLabel: '17:06',
      title: 'Tiptap + Yjs + Hocuspocus 与 WebSocket',
      domain: '后端与并发',
      tags: ['Yjs', 'CRDT', 'Hocuspocus', 'WebSocket'],
      oneLiner: 'WebSocket 是双向电话线（地基），Hocuspocus 是建在上面的协同总台（精装房），Yjs 负责无冲突合并。',
      analogy: 'Tiptap = 黑板粉笔；Yjs = 自动合稿大脑；Hocuspocus = 广播员 + 门禁 + 记账管家。',
      sections: [
        {
          heading: '三者分工与链路',
          points: [
            '进门鉴权：浏览器拿 Go 签发的短期加密票据（AES-256-GCM）连入 Hocuspocus。',
            '无冲突合并（CRDT）：Yjs 给每个字符编唯一坐标，并发编辑与断网重连自动收敛一致。',
            '不手搓裸 WebSocket：省去自研房间隔离、增量补差状态机、光标同步与内存回收的大坑。',
          ],
        },
      ],
      tables: [
        {
          title: 'WebSocket vs Hocuspocus',
          headers: ['维度', 'WebSocket', 'Hocuspocus'],
          rows: [
            ['定位', '底层双向通信协议', '面向 Yjs/Tiptap 的协同后端框架'],
            ['开箱能力', '仅连接/收发/断开', '房间管理、断线补差、光标、鉴权与落库钩子'],
          ],
        },
      ],
      interviewPoints: [
        '分工：Tiptap 管编辑 UI，Yjs（CRDT）管离线和并发无损合并，Hocuspocus 基于 WebSocket 管房间广播和鉴权落库。',
        '选型：不从零写裸 WebSocket，避免重复造同步状态机和内存泄漏，把精力放在企业级安全与一致性上。',
      ],
    },
    {
      id: '2026-12-24-serial-lock-go-cas',
      date: '2026-12-24',
      timeLabel: '17:46',
      title: '零丢字双保险：debounce:0 + 文档级串行锁 + Go CAS',
      domain: '后端与并发',
      tags: ['文档级串行锁', 'CAS乐观锁', 'debounce:0', 'durable_commit'],
      oneLiner: '文档级串行锁管「平时快且不自撞」，Go CAS 管「跨机器极端情况绝不覆盖」，durable_commit 防假保存。',
      analogy: '串行锁 = 每篇文档开一条单车道收费站；Go CAS = 写库前先核对版本号暗号。',
      sections: [
        {
          heading: '为什么缺一不可',
          points: [
            '关防抖（debounce: 0）：默认 2 秒防抖崩了会丢字；关掉后高频打字并发写会触发 CAS 自冲突。',
            '上层文档级串行锁：按 documentId 排队，同文档严禁并发落库（消掉 99% 自冲突），跨文档完全并发。',
            '下层 Go CAS 兜底：单机内存锁管不住多实例扩容、滚动发版、老包迟到和 MCP/Agent 外部写库。',
            '防幻影保存：前端必须等后端回传 durable_commit 才亮“已保存”；冲突时销毁脏 Y.Doc 重载权威快照。',
          ],
        },
      ],
      codeBlocks: [
        {
          title: 'PostgreSQL CAS 原子落库',
          language: 'sql',
          code: `UPDATE documents
SET yjs_state = $1, version = version + 1
WHERE id = $2 AND version = $3;
-- RowsAffected == 1：落库成功；== 0：版本号过期，拒绝覆盖`,
        },
      ],
      interviewPoints: [
        '背景：为防崩溃丢字关闭 2s 防抖（debounce: 0），高频写入直接打库会引发 CAS 自冲突与写放大。',
        '双层配合：上层 Hocuspocus 按 docId 串行锁保单机有序高效；下层 Go 在 PG 做 CAS 版本比对兜底跨实例与外部写入。',
        '闭环：以服务端 durable_commit 确认“已保存”，异常立刻丢弃脏副本重载权威快照。',
      ],
    },
    {
      id: '2026-12-24-sse-multiplexing',
      date: '2026-12-24',
      timeLabel: '18:28',
      title: 'SSE 原理、多路复用与并发流上限治理',
      domain: '后端与并发',
      tags: ['SSE', '多路复用', 'EventSource', 'HTTP/1.1'],
      oneLiner: 'SSE 是不断开的 HTTP 单向推送；多路复用 = 整个工作台只留唯一 1 条 SSE，切 Sheet 发轻量 HTTP 换台。',
      analogy: '只拉 1 根有线电视线（1 条 SSE），切表 = 按遥控器换台（发一次用完即走的 HTTP POST）。',
      sections: [
        {
          heading: '核心机制与治理',
          points: [
            '协议本质：响应头 Content-Type: text/event-stream，天然穿透 Nginx/防火墙并复用 Cookie。',
            '原生优势：EventSource 自带断线自动重连 + Last-Event-ID 补发漏消息。',
            '切表不重连：后端通过同一条 SSE 按 sheetId 贴标签推送，连接开销降 80%+。',
            '并发流上限治理：防用户多开浏览器标签页撞上 HTTP/1.1 同域 6 连接上限，超限自动踢僵尸连接。',
          ],
        },
      ],
      tables: [
        {
          title: 'HTTP vs SSE vs WebSocket',
          headers: ['协议', '比喻', '方向', '典型场景'],
          rows: [
            ['HTTP', '发短信', '一问一答即断', '登录、表单、多维表格写入'],
            ['SSE', '听广播', '服务端单向推', 'AI 打字机、多维表格实时刷新'],
            ['WebSocket', '打电话', '全双工双向', '富文本协同（Yjs）、聊天室'],
          ],
        },
      ],
      pitfalls: [
        {
          wrong: 'SSE 多路复用是同时开多条连接，切表时通知后端换连接。',
          right: '相反！整个工作台只保活唯一 1 条 SSE，切 Sheet 不断连，只发轻量 HTTP 改订阅的 sheetId。',
        },
      ],
      interviewPoints: [
        '定位：SSE 是基于普通 HTTP 的单向流式推送，穿透性好、自带重连，很适合 AI 流式和看板广播。',
        '多路复用：外层保活唯一 1 条 SSE，切 Sheet 发普通 HTTP 换订阅标签，避开 HTTP/1.1 6 连接瓶颈。',
        '治理：限制单用户多标签页并发流总数，及时清理僵尸连接。',
      ],
    },
    {
      id: '2026-12-24-bitable-concurrency',
      date: '2026-12-24',
      timeLabel: '18:38',
      title: '多维表格：HTTP 写 + SSE 推读写分离与同格并发 3 层解法',
      domain: '后端与并发',
      tags: ['多维表格', '读写分离', 'Presence', '409 Conflict'],
      oneLiner: '多人协同 ≠ 必须全走 WebSocket；多维表格「HTTP 写 + SSE 推」既复用完整权限审计，又用 3 层解同格冲突。',
      sections: [
        {
          heading: '为什么不和富文本一样用 WebSocket',
          points: [
            '写特征不同：表格是低频离散修改，且每次写入要走字段级权限（Access Catalog）、审批流、审计并供 MCP/CLI 复用。',
            '原子值不可拼：预算 5000 和 8000 不能 CRDT 拼成 508000，只能由后端权威裁决。',
          ],
        },
        {
          heading: '同格并发 3 层防线',
          points: [
            '第 1 层（交互防撞）：SSE 推送焦点状态（Presence），高亮谁在改哪格，先避开 95% 撞车。',
            '第 2 层（字段级 PATCH）：只提交改动的单列字段，两人改同行不同列互不覆盖。',
            '第 3 层（权威裁决）：普通字段 LWW + SSE 广播版本号；高敏字段带 baseVersion 走 CAS，冲突由 HTTP 直接返 409 Conflict 提示覆盖。',
          ],
        },
      ],
      interviewPoints: [
        '分层选型：富文本高频字符合并用 WebSocket+Yjs；多维表格低频重业务，用 HTTP 写 + SSE 单向推更稳更好管权限。',
        '冲突三层解：Presence 焦点避撞 → 字段级增量 PATCH → 高敏字段带 baseVersion 走 CAS 返 409 精准提示。',
      ],
    },
  ],
}
