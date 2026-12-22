import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, FilePlus2, RotateCw } from 'lucide-react'

import Footer from '../components/Footer.jsx'
import { headFor } from '../seo/head.js'
import { useHead } from '../seo/useHead.js'
import Details from './Details.jsx'
import FilterBar, { NO_FILTERS } from './FilterBar.jsx'
import Hero from './Hero.jsx'
import HowItWorks from './HowItWorks.jsx'
import Matching from './Matching.jsx'
import SourceLogo from './SourceLogo.jsx'
import Tiles from './Tiles.jsx'
import VenueCard from './VenueCard.jsx'
import { findVenues } from './api.js'
import { plural } from './format.js'
import { FAQ } from './faq.js'
import { SOURCES } from './sources.js'
import './journals.css'

const TOO_SHORT = 'Write at least one full line about your study, or paste the abstract.'

function calm() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** What the page holds, as the finder's service wants it. */
function toRequest({ kind, text, paper, filters, sort }) {
  // A title read from a file counts for more than the rest of the text.
  const title = paper?.title && text.startsWith(paper.title) ? paper.title : ''
  return {
    kind,
    title,
    text: title ? text.slice(title.length).trim() : text.trim(),
    sort,
    filters: {
      [kind === 'journal' ? 'quartiles' : 'ranks']: filters.grades,
      scopus: filters.scopus,
      no_fee: filters.no_fee,
      open_access: filters.open_access,
      publisher: filters.publisher,
      ...Object.fromEntries(
        ['max_fee', 'max_weeks', 'subject', 'since'].filter((key) => filters[key]).map((key) => [key, Number(filters[key])]),
      ),
    },
  }
}

export default function JournalsFinder() {
  useHead(headFor('/journals-finder/'), 'journals')

  const [kind, setKind] = useState('journal')
  const [text, setText] = useState('')
  const [paper, setPaper] = useState(null)
  const [filters, setFilters] = useState(NO_FILTERS)
  const [sort, setSort] = useState('fit')

  // idle, matching (first search, with the scan), results
  const [phase, setPhase] = useState('idle')
  const [answer, setAnswer] = useState(null)
  const [searched, setSearched] = useState(null)
  const [busy, setBusy] = useState(false)
  // One message sits under the box, the other above the results.
  const [boxError, setBoxError] = useState('')
  const [error, setError] = useState('')
  const [openKey, setOpenKey] = useState(null)

  const stage = useRef(null)
  const running = useRef(null)

  useEffect(() => () => running.current?.abort(), [])

  /* The answer, null when it failed, undefined when a newer search took over. */
  const ask = useCallback(async (search, fail) => {
    running.current?.abort()
    const control = new AbortController()
    running.current = control
    setBusy(true)
    fail('')
    try {
      const found = await findVenues(toRequest(search), control.signal)
      if (control.signal.aborted) return undefined
      setAnswer(found)
      setSearched(search)
      return found
    } catch (problem) {
      if (control.signal.aborted) return undefined
      fail(problem.message)
      return null
    } finally {
      if (running.current === control) setBusy(false)
    }
  }, [])

  async function search(nextKind = kind) {
    if (text.trim().split(/\s+/).length < 4) {
      setBoxError(TOO_SHORT)
      return
    }
    const next = { kind: nextKind, text, paper, filters: NO_FILTERS, sort: 'fit' }
    setFilters(NO_FILTERS)
    setSort('fit')
    setAnswer(null)
    setError('')
    setPhase('matching')
    requestAnimationFrame(() => stage.current?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }))
    const found = await ask(next, setBoxError)
    if (found === null) {
      setPhase('idle')
      window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })
    } else if (found && calm()) setPhase('results')
  }

  // Filters and sorting keep the text that was searched, not half-typed edits.
  function refine(change) {
    const next = { ...searched, filters, sort, ...change }
    if (change.filters) setFilters(change.filters)
    if (change.sort) setSort(change.sort)
    ask(next, setError)
  }

  function switchKind(next) {
    setKind(next)
    setBoxError('')
  }

  const finishScan = useCallback(() => setPhase('results'), [])

  function startOver() {
    running.current?.abort()
    setPhase('idle')
    setAnswer(null)
    setText('')
    setPaper(null)
    setBoxError('')
    setError('')
    window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })
    document.querySelector('.jf-textarea')?.focus({ preventScroll: true })
  }

  const month = answer?.sources.scopus || ''
  const open = answer?.results.find((venue) => venue.key === openKey) || null
  const showing = phase === 'results' && answer

  return (
    <>
      <main className="jf">
        <Hero
          kind={kind}
          onKind={switchKind}
          text={text}
          onText={(value) => {
            setText(value)
            if (boxError) setBoxError('')
          }}
          paper={paper}
          onPaper={setPaper}
          busy={phase === 'matching'}
          error={boxError}
          onSubmit={() => search()}
        />

        <div ref={stage} className="jf-stage">
          {phase === 'matching' ? (
            <div className="jf-wrap">
              <Matching answer={answer} onDone={finishScan} />
            </div>
          ) : null}

          {showing ? (
            <section className="jf-results" aria-label="Matches">
              <div className="jf-wrap">
                {answer.thin ? (
                  <p className="jf-note jf-thin">
                    Your text is short, so these are rough matches. Add your method and what you found for closer ones.
                  </p>
                ) : null}
                {answer.results.length ? <Tiles answer={answer} /> : null}
                <FilterBar
                  kind={answer.kind}
                  answer={answer}
                  filters={filters}
                  onFilters={(value) => refine({ filters: value })}
                  sort={sort}
                  onSort={(value) => refine({ sort: value })}
                  busy={busy}
                  month={month}
                />
                {error ? (
                  <p className="jf-error jf-error-wide" role="alert">
                    {error}
                    <button type="button" onClick={() => refine({})}>
                      <RotateCw size={15} aria-hidden="true" /> Try again
                    </button>
                  </p>
                ) : null}
              </div>

              <div className={`jf-desk${busy ? ' is-busy' : ''}`}>
                <div className="jf-wrap">
                  {answer.results.length ? (
                    <div className="jf-sheets">
                      <button type="button" className="jf-new" onClick={startOver}>
                        <FilePlus2 size={22} strokeWidth={1.6} aria-hidden="true" />
                        Check another paper
                      </button>
                      {answer.results.map((venue, index) => (
                        <VenueCard
                          key={venue.key}
                          venue={venue}
                          place={index + 1}
                          month={month}
                          onOpen={() => setOpenKey(venue.key)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="jf-empty">
                      <h2>Nothing passes all these filters</h2>
                      <p>
                        {plural(answer.in_field, answer.kind)} {answer.in_field === 1 ? 'is' : 'are'} in your field.
                        Loosen a filter to see them.
                      </p>
                      <button type="button" className="jf-button jf-button-dark" onClick={() => refine({ filters: NO_FILTERS })}>
                        Clear all filters
                      </button>
                    </div>
                  )}
                  <p className="jf-dates">
                    Scopus status from the {month} list. Quartiles from SCImago {answer.sources.scimago}. Fees and waiting
                    times from DOAJ, {answer.sources.doaj}. Example papers and yearly counts from OpenAlex.
                  </p>
                </div>
              </div>
            </section>
          ) : null}
        </div>

        <HowItWorks />

        <section className="jf-sources" aria-labelledby="jf-sources-title">
          <div className="jf-wrap">
            <h2 id="jf-sources-title">The lists behind every fact</h2>
            <ul className="jf-source-list">
              {Object.entries(SOURCES).map(([id, source]) => (
                <li key={id}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    <span className="jf-source-logo">
                      <SourceLogo id={id} height={{ scopus: 34, scimago: 26, doaj: 25, wos: 26 }[id]} />
                    </span>
                    <strong>{source.name}</strong>
                    <span>{source.gives}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="jf-small">
              Conference ranks come from ICORE2026 and cover computer science. UGC stopped the UGC-CARE list in February
              2025, so it is not used here. Fiberarticle is independent. It is not connected with or endorsed by any of
              these organisations, and their names and logos belong to them.
            </p>
          </div>
        </section>

        <section className="jf-faq" aria-labelledby="jf-faq-title">
          <div className="jf-wrap jf-faq-inner">
            <h2 id="jf-faq-title">Before you send your paper</h2>
            <div>
              {FAQ.map((item) => (
                <details key={item.q}>
                  <summary>
                    {item.q}
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
              <p className="jf-small">
                Read more: <Link to="/blogs/how-to-choose-the-right-journal/">how to choose the right journal</Link> and{' '}
                <Link to="/blogs/how-to-check-scopus-indexed-journal/">how to check if a journal is in Scopus</Link>.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Details venue={open} sources={answer?.sources || {}} onClose={() => setOpenKey(null)} />
    </>
  )
}
