import type { InterviewEntry } from './types'

export const baguCrossPlatformEntries: InterviewEntry[] = [
  {
    id: 'yuque-rn-pushy-arch',
    date: '2026-02-06',
    period: '2026-02-06 语雀手册',
    module: 'bagu-crossplatform',
    subCategory: 'React Native 与热更新',
    priority: '高频',
    title: 'React Native Pushy 热更新原理 + RN 0-1 工程架构与 Xcode arm64 排坑',
    tldr: '原生代码（Java/Swift）编成机器码写死在包里，改了必须发商店审核；JS 业务代码跑在 Hermes/JSC 引擎里，Pushy 只下发增量 JS Bundle 就能秒级线上热修复。',
    source: '语雀八股文 · 问题 / React-Native操作手册 / app遇到的问题',
    tags: ['Pushy 热更新', 'Metro Bundle', 'Portal 函数式弹窗', 'Xcode arm64'],
    points: [
      'Pushy 热更新核心原理：App 启动时原生壳加载内置或沙盒里的最新 JS Bundle；发版不涉及新增原生 SDK/权限时，Metro 打出新版 JS 增量 diff 包推到 CDN，Pushy 客户端静默下载校验合并，下次重启立刻生效，支持灰度与异常回滚。',
      '为什么改原生代码不能热更新：一方面原生代码需编译成平台机器码打包进 APK/IPA，动态下发原生代码苹果商店政策明令禁止；另一方面安全与系统权限必须经过应用商店审核。',
      'RN 0-1 核心基建（操作手册沉淀）：React Navigation 路由 + 持久化存储（AsyncStorage/MMKV）+ Ajax 统一鉴权拦截 + 屏幕 px 等比自适应 + 基于 Portal + Observer 的全局函数式弹窗（一行 Portal.show() 唤起，告别满屏 modalVisible 状态）。',
      'iOS 编译经典排坑：老库 Xcode 配置里残留 32 位 i386 架构会导致新版 Xcode 与真机编不过，需全局排查替换/排除为 64 位 arm64（真机）与 x86_64/arm64（Apple Silicon 模拟器）。',
    ],
    spokenAnswer:
      'RN 热更新（像 Pushy）本质利用了原生壳和 JS 引擎分离的架构：原生代码编进 APK/IPA 机器码里且受苹果审核限制没法热更；但业务逻辑是 Metro 打出来的 JS Bundle 跑在 Hermes/JSC 引擎上，所以不加新原生能力时，Pushy 直接下发增量 JS 补丁并支持灰度回滚，线上修 Bug 不用干等苹果 3 天审核。',
  },
  {
    id: 'yuque-miniprogram-extjson',
    date: '2025-09-28',
    period: '2025-09-28 语雀实战',
    module: 'bagu-crossplatform',
    subCategory: '微信小程序 · SaaS 多商户',
    priority: '高频',
    title: '微信小程序第三方代开发模式、模板批量发版与 ext.json 合并原理',
    tldr: 'SaaS 餐饮/零售给上千个品牌发小程序不能手动建上千个代码仓：一套“模板代码”配每个商户独一无二的 ext.json（存 appId/主题/域名/插件），提审时微信自动合并下发。',
    source: '语雀八股文 · 小程序开发',
    tags: ['小程序代开发', '模板开发', 'ext.json', '微信插件'],
    points: [
      '模板开发 vs 代开发模式：把通用业务代码上传到微信开放平台当“代码模板”；每个签约商户授权后，开放平台把「同一份模板 + 该商户专属 ext.json 配置」打包提审，一套代码维护几千家连锁门店。',
      'ext.json 的核心作用：定义 extAppid（商户小程序 AppID）、ext 自定义业务变量（商户 ID、主题色、接口前缀，运行时通过 wx.getExtConfigSync() 读取），以及覆写页面路径、窗口样式和插件配置（如微信学生认证插件）。',
      '高频踩坑“为什么打包后找不到 ext.json”：uni-app / Taro / Webpack 构建默认不会自动把根目录 ext.json 拷进 dist，需在构建配置里显式 copy 到产物根目录，并用微信开发者工具验证 extConfig 合并结果。',
    ],
    spokenAnswer:
      '我们在随行付做餐饮 SaaS 时服务大量连锁品牌，不可能给每家维护独立仓库。用的就是微信第三方模板代开发：核心代码打成一份公共模板，每家品牌的差异（AppID、品牌主题、门店配置、学生卡等插件）全收口在 ext.json 里，构建时显式拷进产物根目录，发版时微信平台自动合并，代码里通过 wx.getExtConfigSync() 动态读取，实现千店一面架构、千店千面装修。',
  },
  {
    id: 'yuque-lowcode-formily',
    date: '2025-04-21',
    period: '2025-04-21 语雀笔记',
    module: 'bagu-crossplatform',
    subCategory: '低代码引擎实战',
    priority: '高频',
    title: '低代码 Formily x-reactions 跨字段联动与画布混合定位避坑',
    tldr: '低代码右侧属性面板靠 Formily JSON Schema 的 x-reactions 声明式联动省掉海量表单代码；画布里“瀑布流组件 + 自由定位浮层”必须隔离容器，避免 relative 嵌套多层 absolute 算错高度。',
    source: '语雀八股文 · 低代码',
    tags: ['Formily', 'x-reactions', '低代码画布', '定位高度坑'],
    points: [
      'void 容器节点：用 type: "void" + x-component: "SCollapse" 做纯 UI 折叠分组容器，不污染最终产出的表单数据结构。',
      'x-reactions 声明式联动：通过 dependencies 声明依赖字段（如 siginInLabel），在 fulfill.state 里用表达式自动联动修改目标字段的 visible、value 或 x-component-props，新增一个配置项不用写一行 React 状态代码。',
      '画布混合定位经典坑：装修页一半是撑开高度的瀑布流楼层，一半是脱离文档流的悬浮元素；relative 会占位，如果子元素 absolute 又嵌套 absolute，拖拽定位和画布总高度会算歪——必须规定自由定位元素挂载到有明确高度的独立定位父容器里，与瀑布流层解耦。',
    ],
    spokenAnswer:
      '低代码编辑器最费人力的其实是右侧几十个相互联动的属性面板。我们用 Formily 的 JSON Schema 加 x-reactions 把字段依赖、显隐和值联动全改成配置声明，加上 void 折叠容器不污染数据。画布布局上也踩过 absolute 嵌套算不准高度的坑，最后把瀑布流楼层和脱离文档流的自由浮层彻底分层隔离才稳住拖拽定位精度。',
  },
  {
    id: 'yuque-ot-vs-crdt',
    date: '2024-03-21',
    period: '2024-03-21 语雀八股',
    module: 'bagu-crossplatform',
    subCategory: '多人实时协同算法',
    priority: '必考',
    title: '多人协同冲突解决：OT 算法（语雀笔记）vs CRDT / Yjs（AI PM 实战）',
    tldr: 'OT 靠中心服务器当裁判“把并发操作互相转换偏移量”（Google Docs 早期方案，中心强依赖）；CRDT（Yjs）靠数学唯一 ID 保证无论啥顺序合并结果绝对一致，天然抗断网和离线编辑。',
    source: '语雀八股文 · ot 算法，浏览器缓存 + AI PM 生产实战',
    tags: ['OT 算法', 'CRDT / Yjs', '多人协同', '冲突合并'],
    points: [
      'OT（Operational Transformation）四要素：Document（文档）、Operation（插入/删除/替换操作）、Transformation（核心 transform 函数：A 在第 1 位插了个字，B 同时想删第 3 位，转换后 B 自动变成删第 4 位）、Pub/Sub 广播通知。',
      'OT 的痛点：强依赖中心服务器按严格顺序仲裁，网络一断或客户端积压几十条操作时，transform 组合逻辑极复杂且容易出现边缘不一致。',
      '为什么我们在 AI PM 选了 CRDT（Yjs）：CRDT 给每个字符分配全局唯一的逻辑时间戳 ID，满足交换律和结合律——不管谁先发谁后发、断网 10 分钟写完再重连，按数学规则自动收敛成一字不差的同一份文档。',
      '协同落地最后一公里（高分收尾）：单靠 Yjs 只能保证“内存合并一致”，生产防丢数据还得配后端 CAS 乐观锁落库 + 服务端 durable_commit 状态向量回执，否则会出现“幻影保存”。',
    ],
    spokenAnswer:
      '多人协同两大流派是 OT 和 CRDT。早年 OT 靠中心服务器当裁判，把两个人的并发插入删除做坐标偏移转换，但一遇到弱网离线和富文本树结构，转换规则极其难写；所以我们在 AI PM 里选了基于 CRDT 的 Yjs——每个字符自带数学唯一坐标，哪怕离线编辑再重连也能天然无冲突收敛。再配上服务端 CAS 原子落库和 durable_commit 回执，才算真正达到企业级不丢数据的标准。',
    table: {
      headers: ['对比维度', 'OT 算法', 'CRDT（如 Yjs）'],
      rows: [
        ['冲突解法', '中心服务器按序做坐标偏移 transform', '数学结构保证任意顺序合并结果一致'],
        ['离线编辑能力', '较弱（断网积压操作难转换）', '极强（天生支持离线 + P2P/多端收敛）'],
        ['复杂度痛点', '富文本/表格复杂操作 transform 极易出 Bug', '内存/元数据体积略大（需定期压缩快照）'],
        ['代表应用', '早期 Google Docs / 腾讯文档', 'Tiptap+Yjs、Figma、Linear、AI PM'],
      ],
    },
  },
]
