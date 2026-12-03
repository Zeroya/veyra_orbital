import { useId, useState } from 'react'
import { questions } from './questions'

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(null)
  const baseId = useId()

  return (
    <section className="questions" id="questions" aria-labelledby="questions-title">
      <div className="questions-inner">
        <h2 id="questions-title">Before you reserve</h2>
        <div className="accordion">
          {questions.map((item) => {
            const open = openId === item.id
            const buttonId = `${baseId}-${item.id}-button`
            const panelId = `${baseId}-${item.id}-panel`
            return (
              <div className="question" key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenId(open ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <span className="mark-toggle" aria-hidden="true">
                      {open ? '–' : '+'}
                    </span>
                  </button>
                </h3>
                <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!open}>
                  <p>{item.answer}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
