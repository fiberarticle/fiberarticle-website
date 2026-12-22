import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'

import { MAX_TEXT } from './api.js'

const THUMB = 30

/** The box for the abstract. It keeps one size; "Expand" opens it over the
    rest of the glass card, which stays exactly as large as it was. */
export default function TextBox({ id, value, onChange, problem, problemId, wide, onWide, onSubmit }) {
  const area = useRef(null)
  const thumb = useRef(null)
  const [scrolls, setScrolls] = useState(false)

  function follow() {
    const { scrollTop, scrollHeight, clientHeight } = area.current
    const room = scrollHeight - clientHeight
    setScrolls(room > 2)
    thumb.current.style.top = `${(scrollTop / Math.max(1, room)) * (clientHeight - THUMB - 16) + 8}px`
  }

  useLayoutEffect(follow, [value, wide])

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined
    const watch = new ResizeObserver(follow)
    watch.observe(area.current)
    return () => watch.disconnect()
  }, [])

  function drag(event) {
    event.preventDefault()
    const text = area.current
    const from = { y: event.clientY, top: text.scrollTop }
    const each = (text.scrollHeight - text.clientHeight) / Math.max(1, text.clientHeight - THUMB - 16)
    const grip = event.currentTarget
    grip.setPointerCapture(event.pointerId)
    grip.onpointermove = (move) => {
      text.scrollTop = from.top + (move.clientY - from.y) * each
    }
    grip.onlostpointercapture = () => {
      grip.onpointermove = null
    }
  }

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
          <span ref={thumb} className="jf-box-thumb" hidden={!scrolls} aria-hidden="true" onPointerDown={drag} />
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
