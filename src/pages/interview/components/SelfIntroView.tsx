import { Check, Clock, Copy, ShieldAlert, Sparkles, Target } from 'lucide-react'
import { useState } from 'react'
import { introHooks, resumeDefenses, selfIntroScripts } from '../../../data/interview-hub'

export function SelfIntroView() {
  const [activeId, setActiveId] = useState(selfIntroScripts[0].id)
  const [copied, setCopied] = useState(false)

  const current = selfIntroScripts.find((s) => s.id === activeId) ?? selfIntroScripts[0]

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.paragraphs.join('\n\n'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failure in insecure contexts.
    }
  }

  return (
    <div className="ih-intro-wrap">
      <div className="ih-intro-tabs" id="intro-script" role="tablist" aria-label="选择自我介绍版本">
        {selfIntroScripts.map((script) => (
          <button
            key={script.id}
            type="button"
            role="tab"
            aria-selected={script.id === current.id}
            className={`ih-intro-tab${script.id === current.id ? ' active' : ''}`}
            onClick={() => setActiveId(script.id)}
          >
            <strong>{script.label}</strong>
            <span>{script.duration}</span>
          </button>
        ))}
      </div>

      <article className="ih-script-card">
        <header className="ih-script-head">
          <div className="ih-script-meta">
            <span className="ih-script-pill"><Clock size={13} />{current.duration}</span>
            <span className="ih-script-scene">{current.scene}</span>
          </div>
          <button type="button" className={`ih-copy-btn${copied ? ' copied' : ''}`} onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? '已复制口语稿' : '一键复制'}</span>
          </button>
        </header>

        <div className="ih-script-body">
          {current.paragraphs.map((para, idx) => (
            <p key={`${current.id}-${idx}`}>{para}</p>
          ))}
        </div>

        <footer className="ih-script-tips" id="intro-tips">
          <div className="ih-script-tips-head"><Sparkles size={14} /><span>临场怎么说更有底气</span></div>
          <ul>
            {current.deliveryTips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </footer>
      </article>

      <section className="ih-intro-section" id="intro-hooks">
        <div className="ih-intro-section-head">
          <Target size={16} />
          <h2>自我介绍后，故意留给面试官的 3 个高分钩子</h2>
        </div>
        <div className="ih-hooks-grid">
          {introHooks.map((item, idx) => (
            <article className="ih-hook-card" id={`intro-hook-${idx}`} key={item.hook}>
              <h3>{item.hook}</h3>
              <p className="ih-hook-why"><strong>为什么有效：</strong>{item.whyItWorks}</p>
              <p className="ih-hook-follow"><strong>怎么顺着展开：</strong>{item.howToFollow}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ih-intro-section" id="intro-defenses">
        <div className="ih-intro-section-head">
          <ShieldAlert size={16} />
          <h2>简历 4 个常见质疑底牌（稳住不虚）</h2>
        </div>
        <div className="ih-defense-list">
          {resumeDefenses.map((item, idx) => (
            <article className="ih-defense-card" id={`intro-defense-${idx}`} key={item.risk}>
              <strong>{item.risk}</strong>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
