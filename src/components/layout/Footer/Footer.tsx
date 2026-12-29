import { navigateTo } from '../../../app/router'
import { AppLogo } from '../../brand/AppLogo/AppLogo'

export function Footer() {
  return (
    <footer className="site-footer">
      <div><AppLogo /><p>以技术栈、框架官方 API 与每日面试复习笔记为主线的中文全栈与 AI 工程学习站点。</p></div>
      <div><span>核心入口</span><button onClick={() => navigateTo('#interview')}>面试沉淀</button><button onClick={() => navigateTo('#review')}>按日期复习笔记</button><button onClick={() => navigateTo('#roadmap')}>学习路线</button><button onClick={() => navigateTo('#technologies')}>技术栈百科</button><button onClick={() => navigateTo('#apis')}>框架官方 API</button></div>
      <div><span>工程证据</span><button onClick={() => navigateTo('#projects')}>项目证据库</button><button onClick={() => navigateTo('#endpoints')}>HTTP 端点</button><button onClick={() => navigateTo('#patterns')}>工程模式</button><button onClick={() => navigateTo('#news')}>技术新闻</button></div>
      <p className="footer-note">Updated · 2026.12.29</p>
    </footer>
  )
}
