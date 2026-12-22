import { BookOpen } from 'lucide-react'

import { number, plural } from './format.js'

/* Four lit tiles that sum up the matches on screen. Type is sized by the
   tile itself (container units), so nothing spills at any width. */

function Clock({ weeks, from, kind }) {
  // The dial is one year: 52 weeks go once round.
  const turn = weeks ? Math.min(weeks, 52) / 52 : 0
  // The words sit in the half the hand is not pointing at.
  const above = turn > 0.25 && turn < 0.75
  return (
    <figure className="jf-tile jf-tile-clock">
      <div className="jf-tile-face">
        <svg viewBox="0 0 200 200" aria-hidden="true">
          {Array.from({ length: 12 }, (_, hour) => (
            <line key={hour} x1="100" y1="22" x2="100" y2="38" transform={`rotate(${hour * 30} 100 100)`} />
          ))}
          {weeks ? (
            <g transform={`rotate(${turn * 360} 100 100)`}>
              <path className="jf-hand" d="M100 92V44" />
            </g>
          ) : null}
          <circle cx="100" cy="100" r="6" className="jf-hub" />
        </svg>
        <div className={`jf-clock-words${above ? ' is-above' : ''}`}>
          {weeks ? <strong>{weeks}</strong> : null}
          <span>{weeks ? (weeks === 1 ? 'week' : 'weeks') : 'Not listed'}</span>
        </div>
      </div>
      <figcaption>
        <b>Usual wait</b>
        {weeks
          ? `From sending to publishing, middle value of ${plural(from, 'journal')}`
          : kind === 'conference'
            ? 'Conferences set their own dates. See each website'
            : 'None of these journals lists its waiting time'}
      </figcaption>
    </figure>
  )
}

function Matched({ total, capped, field, kind }) {
  return (
    <figure className="jf-tile jf-tile-count">
      <div className="jf-tile-face">
        <span className="jf-count-label">{kind === 'conference' ? 'Conferences' : 'Journals'}</span>
        <strong>
          {number(total)}
          {capped ? '+' : ''}
        </strong>
        <span className="jf-count-note">{total === field ? 'in your field' : `of ${number(field)} in your field`}</span>
      </div>
      <figcaption>
        <b>Matches</b>
        After your filters. The closest 30 are shown
      </figcaption>
    </figure>
  )
}

function Years({ years, kind }) {
  const now = new Date().getFullYear()
  const bars = Object.entries(years)
    .map(([year, count]) => ({ year: Number(year), count }))
    .slice(-6)
  const most = Math.max(1, ...bars.map((bar) => bar.count))
  const full = [...bars].reverse().find((bar) => bar.year < now)
  return (
    <figure className="jf-tile jf-tile-years">
      <div className="jf-tile-face">
        <div className="jf-years-head">
          <span className="jf-years-icon">
            <BookOpen aria-hidden="true" />
          </span>
          <span>
            Papers a year
            <small>{kind === 'conference' ? 'In these conferences' : 'In these journals'}</small>
          </span>
        </div>
        {full ? (
          <p className="jf-years-value">
            {number(full.count)} <small>in {full.year}</small>
          </p>
        ) : (
          <p className="jf-years-value">
            <small>No counts for these yet</small>
          </p>
        )}
        <div className="jf-bars">
          {bars.map((bar) => (
            <span
              key={bar.year}
              className="jf-bar"
              title={`${number(bar.count)} papers in ${bar.year}${bar.year === now ? ' so far' : ''}`}
            >
              <i style={{ '--share': bar.count / most }} className={bar.year === now ? 'is-now' : undefined} />
              <small>
                <span>{String(bar.year).slice(0, 2)}</span>
                {String(bar.year).slice(2)}
              </small>
            </span>
          ))}
        </div>
      </div>
      <figcaption>
        <b>How much they publish</b>
        {bars.some((bar) => bar.year === now) ? `${now} is still being counted` : 'From OpenAlex'}
      </figcaption>
      <table className="jf-hidden">
        <caption>Papers a year in the matches shown</caption>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.year}>
              <th scope="row">{bar.year}</th>
              <td>{number(bar.count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

const GRADE_LEVEL = { Q1: 1, Q2: 2, Q3: 3, Q4: 4, 'A*': 1, A: 2, B: 3, C: 4 }

function Grades({ results, kind }) {
  const journal = kind === 'journal'
  const grades = results.map((venue) => venue.quartile || venue.core?.rank || '')
  const top = grades.filter((grade) => (journal ? grade === 'Q1' : grade === 'A*' || grade === 'A')).length
  return (
    <figure className="jf-tile jf-tile-grades">
      <div className="jf-tile-face">
        <span className="jf-grades-label">{journal ? 'In quartile 1' : 'Ranked A* or A'}</span>
        <p className="jf-grades-value">
          {top} <small>of the top {results.length}</small>
        </p>
        <div className="jf-grades">
          {results.map((venue, index) => (
            <span
              key={venue.key}
              data-level={GRADE_LEVEL[grades[index]] || 0}
              title={`${index + 1}. ${venue.name}, ${grades[index] || (journal ? 'no quartile yet' : 'not ranked')}`}
            >
              {index + 1}
            </span>
          ))}
        </div>
      </div>
      <figcaption>
        <b>{journal ? 'Quartiles at a glance' : 'Ranks at a glance'}</b>
        In order of the list. Brighter is {journal ? 'a better quartile' : 'a higher rank'}
      </figcaption>
    </figure>
  )
}

export default function Tiles({ answer }) {
  return (
    <div className="jf-tiles">
      <Clock weeks={answer.summary.weeks.median} from={answer.summary.weeks.from} kind={answer.kind} />
      <Matched total={answer.total} capped={answer.capped} field={answer.in_field} kind={answer.kind} />
      <Years years={answer.summary.papers_by_year} kind={answer.kind} />
      <Grades results={answer.results} kind={answer.kind} />
    </div>
  )
}
