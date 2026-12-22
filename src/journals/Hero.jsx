import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, Check, FileText, FileUp, LoaderCircle, X } from 'lucide-react'

import Room from './Room.jsx'
import { MAX_TEXT } from './api.js'
import { ACCEPT, FileError, readPaper } from './readFile.js'

const EXAMPLES = [
  {
    label: 'Fly ash concrete',
    text: 'Compressive strength and durability of concrete made with fly ash and recycled coarse aggregate, tested after 28 and 90 days of curing. We measured water absorption, chloride penetration and splitting tensile strength for five mixes, and used scanning electron microscopy to explain the change in strength.',
  },
  {
    label: 'Digital payments in rural India',
    text: 'How UPI and mobile wallets change the savings and spending of rural households in India, from a survey of 600 families and a regression model. We look at income, education, trust and smartphone access, and find which of them decide if a family adopts digital payments.',
  },
  {
    label: 'Cancer scans with deep learning',
    text: 'A deep learning model that finds breast cancer in mammography images, compared with the reading of radiologists on a public dataset. We use transfer learning with a convolutional neural network, and report sensitivity, specificity and heat maps that show where the tumour is.',
  },
]

export default function Hero({ kind, onKind, text, onText, paper, onPaper, busy, error, onSubmit }) {
  const fieldId = useId()
  const errorId = useId()
  const picker = useRef(null)
  const [over, setOver] = useState(false)
  const [reading, setReading] = useState(false)
  const [fileError, setFileError] = useState('')
  const latest = useRef(0)

  useEffect(() => () => {
    latest.current = -1
  }, [])

  async function take(file) {
    if (!file) return
    const turn = latest.current + 1
    latest.current = turn
    setReading(true)
    setFileError('')
    try {
      const found = await readPaper(file)
      if (latest.current !== turn) return
      onPaper({ name: file.name, title: found.title })
      onText([found.title, found.text].filter(Boolean).join('\n\n'))
    } catch (problem) {
      if (latest.current !== turn) return
      setFileError(
        problem instanceof FileError ? problem.message : 'That file could not be read. Paste the abstract instead.',
      )
    } finally {
      if (latest.current === turn) setReading(false)
    }
  }

  function drop(event) {
    event.preventDefault()
    setOver(false)
    take(event.dataTransfer.files?.[0])
  }

  function forget() {
    onPaper(null)
    onText('')
    setFileError('')
  }

  const problem = fileError || error
  const what = kind === 'conference' ? 'conferences' : 'journals'

  return (
    <section className="jf-hero" aria-label="Search">
      <Room />

      <div className="jf-hero-inner">
        <div className="jf-glass-halo" aria-hidden="true" />
        <form
          className={`jf-glass${over ? ' is-over' : ''}`}
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit()
          }}
          onDragOver={(event) => {
            event.preventDefault()
            setOver(true)
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOver(false)
          }}
          onDrop={drop}
        >
          <h1 className="jf-title">Find the right journal for your paper</h1>
          <p className="jf-lead">
            Tell us what you studied. We match it with real journals and conferences and show the quartile, Scopus
            status and author fee of each one. Free, with no sign up.
          </p>

          <fieldset className="jf-kind">
            <legend className="jf-hidden">What are you looking for?</legend>
            {[
              ['journal', 'Journals'],
              ['conference', 'Conferences'],
            ].map(([value, label]) => (
              <label key={value} className="jf-kind-option">
                <input type="radio" name="kind" value={value} checked={kind === value} onChange={() => onKind(value)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>

          <div className="jf-inputs">
            <div className="jf-field">
              <label className="jf-hidden" htmlFor={fieldId}>
                Your topic, title or abstract
              </label>
              {/* ph-no-capture keeps an unpublished abstract out of session replay. */}
              <textarea
                id={fieldId}
                className="jf-textarea ph-no-capture"
                value={text}
                maxLength={MAX_TEXT}
                placeholder="Describe your study in a few lines, or paste your title and abstract"
                aria-describedby={problem ? errorId : undefined}
                aria-invalid={Boolean(problem) || undefined}
                onChange={(event) => onText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                    event.preventDefault()
                    onSubmit()
                  }
                }}
              />
            </div>

            <input
              ref={picker}
              type="file"
              accept={ACCEPT}
              className="jf-hidden"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                take(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            {paper ? (
              <div className="jf-drop jf-drop-done ph-no-capture">
                <FileText size={22} strokeWidth={1.7} aria-hidden="true" />
                <span className="jf-drop-name">{paper.name}</span>
                <span className="jf-drop-note">
                  <Check size={14} aria-hidden="true" /> Read on your device
                </span>
                <button type="button" className="jf-drop-remove" onClick={forget} aria-label="Remove this paper">
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="jf-drop"
                disabled={reading}
                onClick={() => picker.current?.click()}
              >
                {reading ? (
                  <LoaderCircle className="jf-spin" size={22} strokeWidth={1.7} aria-hidden="true" />
                ) : (
                  <FileUp size={22} strokeWidth={1.7} aria-hidden="true" />
                )}
                <span className="jf-drop-name">
                  {reading ? (
                    'Reading your paper'
                  ) : (
                    <>
                      <span className="jf-when-mouse">Drop your paper here</span>
                      <span className="jf-when-touch">Add your paper</span>
                    </>
                  )}
                </span>
                <span className="jf-drop-note">PDF or Word. The file stays on your device.</span>
              </button>
            )}
          </div>

          <p id={errorId} className="jf-error" role="alert" hidden={!problem}>
            {problem}
          </p>

          <div className="jf-actions">
            <div className="jf-examples">
              <span className="jf-examples-label">Try one:</span>
              {EXAMPLES.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  className="jf-example"
                  onClick={() => {
                    onPaper(null)
                    setFileError('')
                    onText(example.text)
                  }}
                >
                  {example.label}
                </button>
              ))}
            </div>
            <button type="submit" className="jf-submit" disabled={busy || reading}>
              {busy ? <LoaderCircle className="jf-spin" size={18} aria-hidden="true" /> : null}
              Find {what}
              {busy ? null : <ArrowRight size={18} aria-hidden="true" />}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
