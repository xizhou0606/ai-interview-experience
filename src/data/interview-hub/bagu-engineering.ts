import type { InterviewEntry } from './types'

export const baguEngineeringEntries: InterviewEntry[] = [
  {
    id: 'yuque-ssr-csr-ssg',
    date: '2026-02-25',
    period: '2026-02-25 语雀八股',
    module: 'bagu-engineering',
    subCategory: '渲染架构与 Next.js',
    priority: '必考',
    title: 'CSR vs SSR vs SSG vs ISR 区别 + Nginx 部署差异 + 服务端双端防闪烁',
    tldr: 'CSR 浏览器现画（适合后台），SSG 打包时提前印好（适合官网/文档），SSR 每次请求服务器现画（适合强实时 SEO）；Nginx 托管静态站直接指 root，SSR 必须 proxy_pass 给 Node。',
    source: '语雀八股文 · 问题 / Nextjs，React，PM2，F5',
    tags: ['CSR/SSR/SSG', 'Next.js', 'Nginx 部署', 'UA 防闪烁', 'SEO'],
    points: [
      '三模式对比：① CSR：后端只吐空壳 <div id="root">，全靠浏览器跑 JS 拉数渲染（交互丝滑，但首屏慢、SEO 差）；② SSG（getStaticProps）：构建时一次生成静态 HTML，CDN 秒开，适合新闻/官网，配合 ISR 可按需增量刷新；③ SSR（getServerSideProps）：每次请求 Node 实时查数渲染完整 HTML 返回，数据最新且利 SEO，但吃服务器 CPU。',
      'Nginx 部署区别：CSR / SSG 打包后全是静态文件，Nginx 配 root + index.html 直接流式返回；SSR 必须把完整项目跑在 Node/PM2 上，Nginx 配 proxy_pass http://127.0.0.1:3000 做反向代理。',
      'Next.js 服务端判移动端防闪烁（踩坑精华）：在 Node 入口读 req.headers["user-agent"]，在 _document.js 服务端渲染阶段直接往 <html> 注入 mobile className，避免首屏先吐 PC 样式再在客户端水合突变闪烁。',
      'Next.js 全套 SEO 组合拳：getStaticProps 预渲染 + 语义化 Meta 标签 + 自动生成 sitemap.xml + JSON-LD / 微格式结构化数据 + 语义 URL + HTTPS + 图片懒加载性能提速。',
    ],
    spokenAnswer:
      '渲染选型很简单：需要登录的中后台直接 CSR；内容不怎么变的官网、帮助文档用 SSG 打包静态 HTML 配 Nginx 直接吐，速度最快；既要 SEO 又要实时数据的资讯/商品页用 SSR 或 ISR，部署时 Nginx 反向代理给 PM2 托管的 Node 服务。做双端自适应官网时，一定要在服务端读 User-Agent 提前往 html 挂类名，彻底杜绝首屏水合闪烁。',
    pitfall:
      '并发安全提醒：语雀旧代码把 __IS_MOBILE__ 挂在了 Node 全局变量 global.__IS_MOBILE__ 上！在高并发 SSR 下，A（手机）和 B（电脑）同时请求会互相覆盖同一个 global 变量导致串页面！面试主动说出“不要挂 global，应通过 req/ctx 或 AsyncLocalStorage 按单次请求隔离”，直接拉满架构分！',
    table: {
      headers: ['模式', 'HTML 生成时机', 'Nginx 部署方式', '最佳场景'],
      rows: [
        ['CSR', '浏览器执行 JS 时', 'root 指静态 dist', '中后台、强交互 SaaS'],
        ['SSG / ISR', '构建时（+ 定时/按需增量）', 'root / CDN 静态托管', '品牌官网、文档、博客'],
        ['SSR', '每次请求时 Node 实时拼', 'proxy_pass 到 Node/PM2', '实时搜索页、强 SEO 详情页'],
      ],
    },
  },
  {
    id: 'yuque-pm2-f5-alb',
    date: '2026-02-07',
    period: '2026-02-07 语雀架构',
    module: 'bagu-engineering',
    subCategory: '部署与负载均衡',
    priority: '高频',
    title: 'PM2 vs F5 BIG-IP vs 阿里云 ALB：进程托管与流量负载怎么分工？',
    tldr: '三者不在同一层：DNS 把流量打到外层负载均衡器（硬件 F5 或云端 ALB）分发给多台机器，每台机器内部由 PM2 开 cluster 多核跑满 CPU 并保进程崩溃自启。',
    source: '语雀八股文 · Nextjs，React，PM2，F5',
    tags: ['PM2 Cluster', 'F5 BIG-IP', '阿里云 ALB', 'Nginx', '零停机重载'],
    points: [
      'PM2（单机 Node 进程大管家）：cluster 模式开 instances: "max" 榨干多核 CPU；崩溃自动重启（autorestart）、内存超 1G 自动重启防泄漏（max_memory_restart）、零停机 reload、集中管理日志。',
      'F5 BIG-IP（机房级硬件流量调度器）：管整个数据中心网络流量，按「资源池 → 多台物理机/虚拟机节点 IP:Port」做 4/7 层负载均衡、SSL 卸载和 WAF 防护；贵、可私有化定制强。',
      '阿里云 ALB（公有云托管 7 层负载均衡）：功能对标 F5 但无需运维硬件、按需付费；一项目一 ALB 隔离好但贵，多项目共用一 ALB 省钱但配置复杂、有爆炸半径。',
      '完整流量路径：用户域名 → DNS 解析到 F5/ALB 公网 IP → F5/ALB 路由到业务机器的 Nginx → Nginx 静态直出或反代给本机 PM2 托管的 Node 集群。',
    ],
    spokenAnswer:
      'PM2 和 F5/ALB 不是替代关系而是上下游配合：外层 DNS 先把全网流量引到 F5 或阿里云 ALB 做多机房/多服务器的负载均衡和 SSL 卸载；流量落到单台机器的 Nginx 后，再转发给本机 PM2 托管的 Node 集群，PM2 负责把单机多核 CPU 跑满、挂了秒拉起和零停机热重载。',
  },
  {
    id: 'yuque-webpack-babel',
    date: '2026-02-25',
    period: '2026-02-25 语雀八股',
    module: 'bagu-engineering',
    subCategory: '构建工具 · Webpack & Babel',
    priority: '必考',
    title: 'Webpack 构建全流程、编译优化 & Babel AST 三阶段原理',
    tldr: 'Webpack = 读配置建 Compiler → 从 entry 递归用 Loader 翻译模块建依赖图 → splitChunks 拆 Chunk → Plugin 加工优化输出 Bundle；Babel = Parse 变 AST → Transform 插件改树 → Generate 吐兼容 JS。',
    source: '语雀八股文 · 问题 / react原理，继承',
    tags: ['Webpack 流程', 'Loader vs Plugin', 'Babel AST', '构建优化'],
    points: [
      'Webpack 四大核心阶段：① 初始化（合并配置+命令行，建 Compiler、注册插件 apply）；② 编译（从 entry 出发调 Loader 把 TS/SCSS/图片转成 JS 模块，解析 AST 递归收集依赖构建依赖图）；③ 生成 Chunk（按入口与 splitChunks 拆分代码块）；④ 优化输出（Tree Shaking 删死代码、Terser 压缩、加内容 Hash 落盘 Bundle）。',
      'Loader vs Plugin 一句话区分：Loader 是“翻译官”，只管把非 JS 文件翻译成 Webpack 认识的模块；Plugin 是“生命周期外挂”，通过 Tapable 钩子介入打包任意环节（拆包、注 HTML、删目录、传 CDN）。',
      'Webpack 常见提速瘦身手段：持久化缓存（Webpack 5 cache: { type: "filesystem" }，替代老旧 cache-loader）、多线程（thread-loader，替代已停维的 happypack）、按需引入 + Tree Shaking、生产关 sourcemap、合理 splitChunks 与 CDN 外链（或直接平滑迁到 Rsbuild / Rspack 提速 10 倍）。',
      'Babel 三板斧：① Parse（词法分析变 Token + 语法分析变 AST 抽象语法树）；② Transform（遍历 AST，插件把箭头函数/新语法节点替换成 ES5 节点，按需注 Polyfill）；③ Generate（把改好的 AST 重新拼回目标 JS 字符串）。',
    ],
    spokenAnswer:
      'Webpack 打包记住“入口递归、Loader 翻译、依赖成图、拆块输出”：先建 Compiler 挂好 Plugin，从 entry 开始递归遇到不认识的文件就扔给 Loader 翻译，把所有依赖连成图后按 splitChunks 切成 Chunk，最后做 Tree Shaking 和压缩输出 Bundle。Babel 原理则是经典编译器三步走：源码 Parse 成 AST，插件遍历 Transform 改树节点，再 Generate 吐回低版本兼容 JS。',
    pitfall:
      '细节纠偏：语雀早年笔记写了 happyPack 和 uglifyJS——现在 Webpack 5 面试千万别说这两个过时词！直接说 Webpack 5 内置 `cache: { type: "filesystem" }`、`thread-loader`、`TerserPlugin`，或者直接顺势引出你现在项目用 Rust 底座的 **Rsbuild v2 (Rspack)** 提速 10 倍！',
  },
  {
    id: 'yuque-perf-memory-leak',
    date: '2024-03-12',
    period: '2024-03-12 语雀八股',
    module: 'bagu-engineering',
    subCategory: '性能优化与内存排查',
    priority: '必考',
    title: '首页白屏优化、页面卡顿根因 & 6 大内存泄漏排查清单',
    tldr: '治白屏靠“减体积 + 提渲染 + 稳感知”（CDN/懒加载/SSR/骨架屏）；治卡顿盯死“主线程长任务 + 频繁回流 + 内存泄漏（未清定时器/监听/闭包/游离 DOM）”。',
    source: '语雀八股文 · 问题 / react原理，继承 / 原型，new，浏览器',
    tags: ['白屏优化', '页面卡顿', '内存泄漏', 'Performance / Heap'],
    points: [
      '首页白屏优化 6 板斧：① 路由与重组件按需懒加载 + Tree Shaking 砍首屏包体积；② 开启 Brotli/Gzip + CDN 加速 + DNS 预解析；③ 图片转 WebP/AVIF、懒加载、小图内联；④ 强缓存带 Hash 资源；⑤ 强首屏诉求上 SSR/SSG；⑥ 加 120ms 统一骨架屏降用户等待焦躁感。',
      '页面卡顿三大元凶：① JS 长任务长时间霸占主线程（超过 50ms 掉帧 → 拆任务/Web Worker/虚拟列表）；② 高频读写布局属性引发布局抖动与大量回流重绘（改用 transform/opacity）；③ 内存泄漏越跑越卡直至标签页崩溃。',
      '6 大高频内存泄漏源（必背）：① 意外漏写声明挂到 window 的全局变量；② 忘记 clearInterval/clearTimeout 的定时器；③ 组件卸载没 removeEventListener 解绑的全局监听；④ 闭包长期持有大对象不释放；⑤ 已被删掉的 DOM 节点还被 JS 变量/Map 引用（Detached DOM）；⑥ 不当循环引用。',
      '排查工具：Chrome DevTools → Performance 录火焰图抓红色长任务；Memory 拍两次 Heap Snapshot 对比增量抓 Retained Size 暴涨的对象和 Detached DOM。',
    ],
    spokenAnswer:
      '排查白屏和卡顿我分两步看数据说话：首屏白屏先看 Network 和包分析，靠路由懒加载、拆包预算门禁（我们项目卡死 185KB）、Brotli/CDN 和骨架屏解决；运行时卡顿就用 Chrome Performance 抓超过 50ms 的长任务——大列表上虚拟滚动、重计算丢 Web Worker，越用越卡则用 Memory 拍两次堆快照对比，重点查没清干净的定时器、全局事件监听和游离 DOM 引用。',
  },
  {
    id: 'yuque-ci-tsc-lock-ops',
    date: '2024-09-30',
    period: '2024-03 ~ 2024-09 语雀排坑',
    module: 'bagu-engineering',
    subCategory: '真实工程排坑亮点',
    priority: '高频',
    title: 'CI 跑 tsc 内存溢出治理、Lock 锁源/二进制构建排坑、Ingress 超时与 Flex 布局',
    tldr: '都是面试官最爱听的真实线上排坑案例：tsc --noEmit + 提 Node 堆内存落 CI 门禁、锁文件私服源/原生二进制预编译排障、Rancher Ingress 超时与 Flex 精准三列。',
    source: '语雀八股文 · 问题 / 构建时的问题->lock源和二进制文件 / 日常遇到的问题',
    tags: ['CI tsc OOM', 'lock 锁源', 'Rancher Ingress', 'Flex 三列'],
    points: [
      '大型多业务仓 CI 接 TypeScript 门禁（简历/面试亮点）：直接跑 tsc 直接内存溢出 OOM；解法：① 加 --noEmit 只做类型校验不生成文件大幅降内存；② 配 NODE_OPTIONS="--max-old-space-size=4096" 扩容 V8 堆内存；③ 联合各业务方分批清零存量报错后锁死 CI 门禁，彻底拦住脏类型合入。',
      '构建期 lock 源与二进制依赖排坑：CI 装包常因 package-lock/yarn.lock 里锁死了内网旧私服地址或不同 OS 架构（Mac arm64 vs Linux x64）缺失原生二进制（如 node-sass/sharp/esbuild）失败——统一镜像源、删错锁重生成并在 Docker 构建镜像里对齐架构和 Node 版本即可根治。',
      '测试环境接口 504 超时排查（真实踩坑）：Rancher K8s 部署下，改了 Nginx 超时还不生效，因为域名流量先过 Rancher Ingress 控制器，必须同步调大 Ingress 的 proxy-read-timeout / proxy-send-timeout 注解！',
      'Flex 一行展示三列且带 margin 20px：容器 display: flex; flex-wrap: wrap; 子项 flex: 0 0 calc(33.333% - 40px); margin: 20px; box-sizing: border-box;（现代项目直接用 CSS Grid grid-template-columns: repeat(3, 1fr); gap: 20px; 更清爽）。',
    ],
    spokenAnswer:
      '分享两个我在线上真排查过的工程坑：一是老多业务大仓接 TS CI 门禁直接跑爆内存，我们改用 tsc --noEmit 只检不输出再调大 max-old-space-size 才稳跑起来；二是 Rancher 环境下导出大报表接口老 504，改完应用 Nginx 超时照样断，最后顺着链路查到是域名入口的 Ingress 注解超时卡死了，调完立刻恢复。',
  },
]
