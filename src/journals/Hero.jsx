import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@radix-ui/themes'
import { ArrowRight, Check, FileText, FileUp, LoaderCircle, X } from 'lucide-react'

import Around from './Around.jsx'
import TextBox from './TextBox.jsx'
import { ACCEPT, FileError, readPaper } from './readFile.js'

export default function Hero({ kind, onKind, text, onText, paper, onPaper, busy, error, onSubmit }) {
  const fieldId = useId()
  const errorId = useId()
  const picker = useRef(null)
  const [over, setOver] = useState(false)
  const [wide, setWide] = useState(false)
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

  // The message under the box must be in sight, so an opened box closes.
  function send() {
    setWide(false)
    onSubmit()
  }

  return (
    <section className="jf-hero" aria-label="Search">
      <div className="jf-hero-inner">
        <Around />
        <div className="jf-glass-halo" aria-hidden="true" />
        <form
          className={`jf-glass${over ? ' is-over' : ''}`}
          onSubmit={(event) => {
            event.preventDefault()
            send()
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
          <h1 className="jf-title">Find the right journals for your manuscript</h1>
          <p className="jf-lead">
            Tell us what you have researched. We match it with real journals and conferences and show the quartile,
            Scopus status and author fee of each one.
          </p>

          <fieldset className="jf-kind" data-kind={kind} inert={wide ? '' : undefined}>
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
            <TextBox
              id={fieldId}
              value={text}
              onChange={onText}
              problem={problem}
              problemId={errorId}
              wide={wide}
              onWide={setWide}
              onSubmit={send}
            />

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
                <button type="button" className="jf-drop-remove" onClick={forget} aria-label="Remove this file">
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="jf-drop"
                disabled={reading}
                inert={wide ? '' : undefined}
                onClick={() => picker.current?.click()}
              >
                {reading ? (
                  <LoaderCircle className="jf-spin" size={22} strokeWidth={1.7} aria-hidden="true" />
                ) : (
                  <FileUp size={22} strokeWidth={1.7} aria-hidden="true" />
                )}
                <span className="jf-drop-name">
                  {reading ? (
                    'Reading your file'
                  ) : (
                    <>
                      <span className="jf-when-mouse">Drop your file here</span>
                      <span className="jf-when-touch">Add your file</span>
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
            <Button
              type="submit"
              className="jf-submit"
              variant="classic"
              color="green"
              size="3"
              radius="large"
              loading={busy}
              disabled={busy || reading}
            >
              Find {what}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
          </div>
        </form>
      </div>
    </section>
  )
}
