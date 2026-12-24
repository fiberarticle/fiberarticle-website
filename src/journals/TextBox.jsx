import { Maximize2, Minimize2 } from 'lucide-react'

import { MAX_TEXT } from './api.js'
import useThumb from './useThumb.js'

/** The box for the abstract. It keeps one size; "Expand" opens it over the
    rest of the glass card, which stays exactly as large as it was. */
export default function TextBox({ id, value, onChange, problem, problemId, wide, onWide, onSubmit }) {
  const { area, follow, thumb } = useThumb({ length: 30, inset: 8, again: `${wide} ${value}` })

  return (
    <div className="jf-field">
      <div className={`jf-box${wide ? ' is-wide' : ''}`} data-invalid={Boolean(problem) || undefined}>
        <label className="jf-hidden" htmlFor={id}>
          Your topic, title or abstract
        </label>
        <div className="jf-box-text">
          {/* ph-no-capture keeps an unpublished abstract out of session replay. */}
          <textarea
            ref={area}
            id={id}
            className="jf-textarea ph-no-capture"
            value={value}
            maxLength={MAX_TEXT}
            placeholder="Describe your study in a few lines, or paste your title and abstract"
            aria-describedby={problem ? problemId : undefined}
            aria-invalid={Boolean(problem) || undefined}
            onScroll={follow}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault()
                onSubmit()
              }
              if (event.key === 'Escape' && wide) onWide(false)
            }}
          />
          <span {...thumb} />
        </div>
        <button
          type="button"
          className="jf-box-size"
          aria-expanded={wide}
          onClick={() => {
            onWide(!wide)
            area.current.focus({ preventScroll: true })
          }}
        >
          {wide ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}
          {wide ? 'Close' : 'Expand'}
        </button>
      </div>
    </div>
  )
}
