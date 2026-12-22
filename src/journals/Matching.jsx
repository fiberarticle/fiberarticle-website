import { useEffect, useMemo, useRef, useState } from 'react'

import { number } from './format.js'

const ROWS = 4
// From the click to the results. A slow answer still gets time to be seen.
const SHOW = 6000
const LEAST = 2600

/* Shapes for the pills until the answer arrives. Only their length is ever
   seen: text left of the line is drawn as dots. */
const BLANKS = [22, 30, 18, 26, 34, 20, 28, 16, 24, 32, 19, 27].map((length) => ({ name: 'x'.repeat(length), ticked: false }))

function Pills({ rows, plain }) {
  return rows.map((row, index) => (
    <div key={index} className="jf-scan-row" style={{ '--row': index }}>
      {row.map((pill, at) => (
        <span key={at} className={`jf-pill${plain ? '' : ' jf-pill-dots'}`}>
          <span className="jf-pill-text">{pill.name}</span>
          {plain && pill.ticked ? (
            <svg viewBox="0 0 16 16" width="15" height="15">
              <circle cx="8" cy="8" r="7.5" fill="#12b32a" />
              <path d="m4.9 8.2 2.1 2.1 4.1-4.3" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
        </span>
      ))}
    </div>
  ))
}

/**
 * Plays while the finder works. The names that come out on the right are the
 * real answer, and a tick means the name is on the Scopus list. It stays for
 * six seconds however quick the answer is, then hands over to the results.
 */
export default function Matching({ answer, onDone }) {
  const [step, setStep] = useState(0)
  const [run, setRun] = useState(SHOW)
  const began = useRef(0)

  useEffect(() => {
    began.current = performance.now()
  }, [])

  useEffect(() => {
    if (!answer) return undefined
    const left = Math.max(LEAST, SHOW - (performance.now() - began.current))
    setRun(left)
    const timers = [
      setTimeout(() => setStep(1), left * 0.1),
      setTimeout(() => setStep(2), left * 0.42),
      setTimeout(() => setStep(3), left * 0.72),
      setTimeout(onDone, left),
    ]
    return () => timers.forEach(clearTimeout)
  }, [answer, onDone])

  const rows = useMemo(() => {
    const names = answer
      ? answer.results.slice(0, 16).map((venue) => ({ name: venue.name, ticked: venue.scopus }))
      : BLANKS
    const list = names.length ? names : BLANKS
    return Array.from({ length: ROWS }, (_, row) =>
      Array.from({ length: 5 }, (_unused, at) => list[(row + at * ROWS) % list.length]),
    )
  }, [answer])

  const meeting = answer?.kind === 'conference'
  const said = !answer
    ? 'Reading your text'
    : step < 1
      ? 'Text read'
      : step < 2
        ? `${number(answer.in_field)} ${meeting ? 'conferences' : 'journals'} in your field`
        : step < 3
          ? 'Scopus status checked'
          : `${meeting ? 'Ranks' : 'Quartiles'} checked`

  return (
    <section className="jf-scan" aria-label="Matching">
      <p className="jf-hidden" role="status">
        {said}
      </p>
      <div className={`jf-scan-card${answer ? ' is-running' : ''}`} style={{ '--run': `${run}ms` }} aria-hidden="true">
        <div className="jf-scan-glow" />
        <div className="jf-scan-side jf-scan-before">
          <Pills rows={rows} />
        </div>
        <div className="jf-scan-side jf-scan-after">{answer ? <Pills rows={rows} plain /> : null}</div>
        <div className="jf-scan-line" />
        <div className="jf-scan-said">
          <span className="jf-scan-ring" />
          {said}
        </div>
        <div className="jf-scan-mark">
          <img src="/fiberarticle-logos/Fiberarticle_Logo_Without_Background.svg" alt="" height="24" />
        </div>
      </div>
    </section>
  )
}
