import { useId, useState } from 'react'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'

import { SUBJECTS } from './subjects.js'
import { number } from './format.js'

export const NO_FILTERS = {
  grades: [],
  scopus: false,
  no_fee: false,
  open_access: false,
  max_fee: '',
  max_weeks: '',
  subject: '',
  publisher: '',
  since: '',
}

export function countFilters(filters) {
  return Object.entries(filters).filter(([, value]) => (Array.isArray(value) ? value.length : value)).length
}

function Pick({ label, value, onChange, options, any }) {
  const id = useId()
  return (
    <div className="jf-pick">
      <label htmlFor={id}>{label}</label>
      <span className="jf-pick-box">
        <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
          <option value="">{any}</option>
          {options.map(([key, text]) => (
            <option key={key} value={key}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </span>
    </div>
  )
}

/** The glass card over the hills. The grade row and every filter ask the
    finder again; the counts beside each grade already respect the others. */
export default function FilterBar({ kind, answer, filters, onFilters, sort, onSort, busy, month }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const journal = kind === 'journal'
  const grades = journal ? ['Q1', 'Q2', 'Q3', 'Q4'] : ['A*', 'A', 'B', 'C']
  const set = (change) => onFilters({ ...filters, ...change })
  const active = countFilters({ ...filters, grades: [] })
  const year = new Date().getFullYear()

  function toggleGrade(grade) {
    const next = filters.grades.includes(grade)
      ? filters.grades.filter((other) => other !== grade)
      : [...filters.grades, grade]
    set({ grades: next.length === grades.length ? [] : next })
  }

  return (
    <div className="jf-hills">
      <div className="jf-weather" aria-busy={busy}>
        <div className="jf-weather-top">
          <p className="jf-weather-count" role="status">
            <strong>
              {number(answer.total)}
              {answer.capped ? '+' : ''}
            </strong>
            <span>{answer.total === 1 ? kind : `${kind}s`} for your paper</span>
          </p>
          <div className="jf-weather-side">
            <Pick
              label="Sort by"
              value={sort === 'fit' ? '' : sort}
              onChange={(value) => onSort(value || 'fit')}
              any="Closest fit"
              options={
                journal
                  ? [
                      ['quartile', 'Best quartile'],
                      ['fastest', 'Shortest wait'],
                      ['cheapest', 'Lowest fee'],
                    ]
                  : [['quartile', 'Best rank']]
              }
            />
          </div>
        </div>

        <div className="jf-grade-row" role="group" aria-label={journal ? 'Quartile' : 'Conference rank'}>
          <button type="button" aria-pressed={!filters.grades.length} onClick={() => set({ grades: [] })}>
            All
            <small>{number(answer.grades.all)}</small>
          </button>
          {grades.map((grade) => (
            <button
              key={grade}
              type="button"
              aria-pressed={filters.grades.includes(grade)}
              onClick={() => toggleGrade(grade)}
            >
              {grade}
              <small>{number(answer.grades[grade] || 0)}</small>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="jf-more"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          {open ? 'Hide filters' : 'More filters'}
          {active ? <span className="jf-more-count">{active}</span> : null}
        </button>

        <div id={panelId} className={`jf-filters${open ? ' is-open' : ''}`}>
          <div className="jf-toggles">
            <button type="button" aria-pressed={filters.scopus} onClick={() => set({ scopus: !filters.scopus })}>
              In Scopus ({month})
            </button>
            {journal ? (
              <>
                <button type="button" aria-pressed={filters.no_fee} onClick={() => set({ no_fee: !filters.no_fee, max_fee: '' })}>
                  No author fee
                </button>
                <button
                  type="button"
                  aria-pressed={filters.open_access}
                  onClick={() => set({ open_access: !filters.open_access })}
                >
                  Open access
                </button>
              </>
            ) : null}
          </div>

          <div className="jf-picks">
            {journal ? (
              <Pick
                label="Highest fee"
                value={filters.max_fee}
                onChange={(value) => set({ max_fee: value, no_fee: false })}
                any="Any"
                options={[
                  ['200', '$200'],
                  ['500', '$500'],
                  ['1000', '$1,000'],
                  ['2000', '$2,000'],
                ]}
              />
            ) : null}
            {journal ? (
              <Pick
                label="Longest wait"
                value={filters.max_weeks}
                onChange={(value) => set({ max_weeks: value })}
                any="Any"
                options={[
                  ['8', '8 weeks'],
                  ['12', '12 weeks'],
                  ['20', '20 weeks'],
                  ['30', '30 weeks'],
                ]}
              />
            ) : null}
            <Pick
              label="Subject"
              value={filters.subject}
              onChange={(value) => set({ subject: value })}
              any="Any"
              options={SUBJECTS}
            />
            {journal ? (
              <Pick
                label="Publisher"
                value={filters.publisher}
                onChange={(value) => set({ publisher: value })}
                any="Any"
                options={answer.publishers.map((p) => [p.name, `${p.name} (${p.count})`])}
              />
            ) : null}
            <Pick
              label="Similar papers since"
              value={filters.since}
              onChange={(value) => set({ since: value })}
              any="Any"
              options={[0, 1, 2, 3, 4].map((ago) => [String(year - ago), String(year - ago)])}
            />
          </div>

          {active || filters.grades.length ? (
            <button type="button" className="jf-clear" onClick={() => onFilters(NO_FILTERS)}>
              Clear all filters
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
