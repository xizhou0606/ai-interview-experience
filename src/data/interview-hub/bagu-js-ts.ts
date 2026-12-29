import type { InterviewEntry } from './types'

export const baguJsEntries: InterviewEntry[] = [
  {
    id: 'yuque-prototype-new',
    date: '2025-12-17',
    period: '2025-12-17 语雀八股',
    module: 'bagu-js',
    subCategory: 'JS 核心 · 原型与 new',
    priority: '必考',
    title: '原型、原型链与手写 new 的 4 个步骤',
    tldr: '函数有 prototype，对象有 __proto__ 指着构造函数的 prototype；找属性顺着 __proto__ 往上爬到 null 就是原型链；new 本质是“造空对象→连原型→绑 this 执行→判返回值”。',
    source: '语雀八股文 · 原型，new，浏览器',
    tags: ['原型链', 'new 原理', '手写题'],
    points: [
      'prototype（显示原型）：每个普通函数都有（箭头函数和 Function.prototype.bind() 返回的函数没有），用来放给实例共享的方法。',
      '__proto__（隐式原型）：每个对象都有，指向创建它的构造函数的 prototype（标准访问方式是 Object.getPrototypeOf）。',
      '原型链查找：访问 obj.x 时自己没有就顺着 __proto__ 往上找，直到 Object.prototype.__proto__ === null，找不到返回 undefined。',
      'new 四步曲：① 创建空对象并把原型连到 Constructor.prototype（推荐 Object.create）；② 用 apply 把构造函数 this 绑到该对象执行；③ 若构造函数返回对象/函数则用返回值，否则返回新对象。',
    ],
    spokenAnswer:
      '原型链一句话讲清：每个对象内部都有个隐式指针指向它构造函数的 prototype，查属性自己没有就顺着链子往上翻，翻到顶是 null。new 干了四件事：先造个空对象把它的原型连到构造函数 prototype 上，然后把 this 绑到这个新对象去跑构造函数，最后看构造函数有没有手动 return 一个引用类型，有就返回那个，没有就返回刚造的新对象。',
    code: {
      title: '手写 myNew（面试直接写这个最稳）',
      snippet: `function myNew(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype)
  const result = Constructor.apply(obj, args)
  return (result && (typeof result === 'object' || typeof result === 'function'))
    ? result
    : obj
}`,
    },
  },
  {
    id: 'yuque-js-inheritance',
    date: '2024-03-12',
    period: '2024-03-12 语雀八股',
    module: 'bagu-js',
    subCategory: 'JS 核心 · 继承方式',
    priority: '高频',
    title: 'JS 继承的演进：从原型链到寄生组合与 ES6 Class',
    tldr: 'ES6 class extends 是语法糖，底层原理就是最完美的「寄生组合继承」：实例属性靠父类 call 借用，原型方法靠 Object.create 挂载，绝不多调一次父类构造函数。',
    source: '语雀八股文 · react原理，继承',
    tags: ['继承', '寄生组合继承', 'ES6 class'],
    points: [
      '原型链继承的坑：Child.prototype = new Parent()，所有子类实例共享父类里的引用属性（改一个数组全跟着变），且没法给父类传参。',
      '构造函数借用（Parent.call(this)）的坑：能传参且属性独立，但继承不到父类 prototype 上的共享方法。',
      '寄生组合继承（最优解）：构造函数里 Parent.call(this, ...args) 拿实例属性；原型上 Child.prototype = Object.create(Parent.prototype) 再把 constructor 指回 Child，只调一次父类构造函数。',
      'ES6 class extends：必须先调 super() 才会有 this（先由父类创建实例对象，再由子类加工），还能继承父类的静态方法（Child.__proto__ = Parent）。',
    ],
    spokenAnswer:
      'JS 继承核心要记住两个演进痛点：纯原型链继承会共享引用属性、纯 call 借用构造函数拿不到原型方法。所以标准答案就是寄生组合继承——实例属性用 Parent.call(this) 独立拿，原型方法用 Object.create(Parent.prototype) 搭桥，只调一次父类。ES6 的 class extends 本质就是它的语法糖，多了一个静态方法继承和强制先 super() 再用 this。',
  },
  {
    id: 'yuque-event-loop',
    date: '2025-12-17',
    period: '2025-12-17 语雀八股',
    module: 'bagu-js',
    subCategory: 'JS 核心 · 异步与事件循环',
    priority: '必考',
    title: 'Event Loop（事件循环）：同步 → 清空全部微任务 → 渲染 → 取 1 个宏任务',
    tldr: 'JS 是单线程的，核心口诀：“先跑完同步代码，再把当前队列里所有微任务一口气清空，必要时重绘 UI，然后再从宏任务队列取 1 个出来跑”。',
    source: '语雀八股文 · 原型，new，浏览器',
    tags: ['Event Loop', '微任务', '宏任务', 'Promise', 'async/await'],
    points: [
      '常见微任务（Microtask）：Promise.then/catch/finally、await 后面的代码、queueMicrotask、MutationObserver。',
      '常见宏任务（Macrotask）：script 整体代码、setTimeout / setInterval、DOM 事件回调、I/O、MessageChannel。',
      '关键易错点：new Promise(fn) 里的 fn 是立刻同步执行的，只有 .then 才进微任务；await 右边的表达式同步执行，await 下面的代码相当于包在 .then 里进微任务。',
      '插队规则：微任务执行期间如果又产生了新的微任务，会在本轮渲染和下个宏任务之前全部继续清完（所以递归微任务会卡死页面渲染）。',
    ],
    spokenAnswer:
      '浏览器 Event Loop 我记成四拍循环：先跑完当前宏任务里的同步代码；然后把微任务队列里所有 Promise.then、await 后续全清空（哪怕中途新冒出来的微任务也一并清完）；接着浏览器看需不需要渲染一帧；最后再去宏任务队列取下一个 setTimeout 或事件回调开始下一轮。',
  },
  {
    id: 'yuque-call-apply-bind',
    date: '2026-02-25',
    period: '2026-02-25 语雀八股',
    module: 'bagu-js',
    subCategory: 'JS 核心 · this 与深拷贝',
    priority: '必考',
    title: 'call / apply / bind 区别、深拷贝与存储差异（栈 vs 堆）',
    tldr: 'call/apply 立刻改 this 执行（参数散传 vs 数组传），bind 只返回绑好 this 的新函数；基本类型值存栈、引用类型指针存栈实体存堆；深拷贝要防循环引用。',
    source: '语雀八股文 · 问题 / 原型，new，浏览器 / 日常遇到的问题',
    tags: ['call/apply/bind', '深拷贝', '栈与堆', '空值合并 ??'],
    points: [
      'call / apply / bind：三者都用来显式改变 this 指向。call(ctx, a, b) 散传立刻执行；apply(ctx, [a, b]) 数组传参立刻执行；bind(ctx, a) 不立刻执行而是返回新函数（且多次 bind 只认第一次）。',
      '基本类型 vs 引用类型存储：Number/String/Boolean/null/undefined/Symbol/BigInt 值直接存在栈内存，复制是值拷贝；Object/Array/Function 实体存在堆内存，栈里只存内存地址指针，直接赋值只是浅拷贝地址。',
      '深拷贝要点：JSON.parse(JSON.stringify()) 会丢函数、undefined、Symbol、正则且遇循环引用报错；工程首选 structuredClone()，手写则用递归 + WeakMap 缓存已拷贝对象防循环引用死循环。',
      '空值合并运算符 ??：local ?? "zh" 只在左侧为 null 或 undefined 时取默认值，比 || 更安全（不会被 0、""、false 误伤）。',
    ],
    spokenAnswer:
      'call 和 apply 都是立刻改变 this 执行，区别只在于参数是一个个传还是打包成数组传；bind 则是先绑死 this 返回一个新函数等你以后再调。说到拷贝，基本类型直接存栈里互不干扰，引用类型栈里只存指向堆的指针，所以深拷贝除了递归复制每一层，面试一定要主动补一句“用 WeakMap 记已经拷贝过的对象来防循环引用，现代浏览器也可以直接用 structuredClone”。',
    code: {
      title: '带循环引用防护的手写 deepClone',
      snippet: `function deepClone(target, seen = new WeakMap()) {
  if (target === null || typeof target !== 'object') return target
  if (seen.has(target)) return seen.get(target)
  const copy = Array.isArray(target) ? [] : {}
  seen.set(target, copy)
  for (const key of Reflect.ownKeys(target)) {
    copy[key] = deepClone(target[key], seen)
  }
  return copy
}`,
    },
  },
  {
    id: 'yuque-cjs-esm-ts',
    date: '2026-02-25',
    period: '2026-02-25 语雀八股',
    module: 'bagu-js',
    subCategory: '模块化与 TypeScript',
    priority: '高频',
    title: 'CommonJS vs ESModule、JS vs TS 及 TS 新增类型',
    tldr: 'CJS 是运行时动态加载的值拷贝，ESM 是编译期静态分析的只读引用（因此才能做 Tree Shaking）；TS 是 JS 的静态类型超集，编译后类型全擦除。',
    source: '语雀八股文 · 问题 / 原型，new，浏览器',
    tags: ['CommonJS', 'ESModule', 'Tree Shaking', 'TypeScript 类型'],
    points: [
      'CommonJS vs ESModule：① 加载时机：CJS 运行时同步加载（可写在 if 里），ESM 编译期静态分析；② 输出本质：CJS 输出值的拷贝（改源模块原始值不影响外部），ESM 输出只读动态引用；③ 工程价值：正因为 ESM 静态可分析，打包工具才能做 Tree Shaking 删掉死代码。',
      '模块化的三大好处：彻底解决全局命名冲突、提升代码复用性、边界清晰更好维护。',
      'JS vs TS 核心差异：TS 在写代码和编译期提前拦截空指针、拼错字段、传错参数等低级线上 Bug，提升大型项目重构信心与 IDE 补全；编译成 JS 后零运行时体积开销。',
      'TS 相对 JS 新增的核心类型：any（逃生舱）、unknown（类型安全的 any，用前必须收窄）、never（永不返回，用于穷举检查）、void、tuple（元组）、enum（枚举）、interface / type、泛型（Generics）与工具类型（Partial/Pick/Omit/Record/ReturnType）。',
    ],
    spokenAnswer:
      'CommonJS 和 ESModule 记住两条最核心的区别：第一 CJS 是运行时加载、输出的是值的拷贝，ESM 是编译期静态解析、输出的是值的动态只读引用；第二正因为 ESM 依赖关系在编译前就定死了，Webpack/Vite/Rsbuild 才能放心做 Tree Shaking。TS 则是给 JS 穿编译期防弹衣，重点强调 unknown 比 any 安全、never 用来做联合类型穷举兜底。',
    table: {
      headers: ['对比维度', 'CommonJS (require)', 'ESModule (import)'],
      rows: [
        ['加载时机', '运行时动态同步加载', '编译期静态分析（异步友好）'],
        ['导出本质', '值的浅拷贝', '值的动态只读引用（Live Binding）'],
        ['Tree Shaking', '不支持（动态路径难分析）', '原生支持（静态结构）'],
        ['顶层 this', '指向当前模块 exports', 'undefined'],
      ],
    },
  },
  {
    id: 'yuque-algo-handwrite',
    date: '2026-02-25',
    period: '2026-02-25 语雀八股',
    module: 'bagu-js',
    subCategory: '高频基础手写题',
    priority: '高频',
    title: '语雀高频手写 4 件套：两数之和 / 数组去重 / 冒泡排序 / 扁平菜单找面包屑',
    tldr: '两数之和用 Map 把 O(n²) 降到 O(n)；数组去重基本类型用 Set、对象数组用 Map 按 id；冒泡排序加 swapped 提前剪枝；扁平菜单转面包屑用 while 沿 parentId 向上 unshift。',
    source: '语雀八股文 · 问题 / 日常遇到的问题',
    tags: ['两数之和', '数组去重', '冒泡排序', '面包屑算法'],
    points: [
      '两数之和（如 [1, 3, 6] 找和为 7）：建一个 Map 存“值→下标”，遍历到 num 时看 target - num 在不在 Map 里，在就直接返回下标，时间复杂度 O(n)。',
      '数组去重：原始值数组最简 [...new Set(arr)]；对象数组按 id 去重用 new Map(arr.map(item => [item.id, item])).values()，既去重又保序。',
      '冒泡排序：双层循环两两比较把最大数“冒”到末尾，内层边界减 i，加一个 swapped 标记——如果某一轮零交换说明已经有序直接 break，最好时间复杂度降到 O(n)。',
      '扁平菜单回溯面包屑（业务高频）：已知当前节点 parentId，用 while (pK) 循环从 flatMenus.find(x => x.id === pK) 不断 unshift 塞进数组头部（更优：先转 id→item Map 避免循环内 O(n) 查找）。',
    ],
    spokenAnswer:
      '这几道基础手写记住最优雅的写法就行：两数之和一定用 HashMap 一遍扫过 O(n) 搞定；去重原始值用 Set、对象按主键用 Map；冒泡排序顺手写个 swapped 剪枝体现性能意识；扁平菜单回溯面包屑先建 Map 再 while 沿 parentId 往上找，把 O(n²) 降到 O(n)。',
    code: {
      title: '两数之和 O(n) + 冒泡排序（带剪枝）+ 面包屑 O(n)',
      snippet: `// 1. 两数之和 [1, 3, 6], target = 7 -> [0, 2]
function twoSum(nums, target) {
  const map = new Map()
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]
    if (map.has(need)) return [map.get(need), i]
    map.set(nums[i], i)
  }
  return []
}

// 2. 数组去重
const uniquePrimitive = (arr) => [...new Set(arr)]
const uniqueById = (arr) => [...new Map(arr.map((x) => [x.id, x])).values()]

// 3. 冒泡排序（带提前退出）
function bubbleSort(arr) {
  const res = [...arr]
  for (let i = 0; i < res.length - 1; i++) {
    let swapped = false
    for (let j = 0; j < res.length - 1 - i; j++) {
      if (res[j] > res[j + 1]) {
        ;[res[j], res[j + 1]] = [res[j + 1], res[j]]
        swapped = true
      }
    }
    if (!swapped) break
  }
  return res
}

// 4. 扁平菜单回溯面包屑（先建 Map 避免 O(n²)）
function buildBreadcrumb(flatMenus, currentId) {
  const byId = new Map(flatMenus.map((m) => [m.id, m]))
  const path = []
  let cursor = byId.get(currentId)
  while (cursor) {
    path.unshift({ id: cursor.id, title: cursor.label })
    cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined
  }
  return path
}`,
    },
  },
]
