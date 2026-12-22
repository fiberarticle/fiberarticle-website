import { Check, Clock3, IndianRupee, Minus, Wallet } from 'lucide-react'

import { FIT, feeWords, listWords, scopusWords, weeksWords } from './format.js'

export function GradeTag({ venue }) {
  if (venue.quartile) return <span className={`jf-tag jf-tag-${venue.quartile.toLowerCase()}`}>{venue.quartile}</span>
  if (venue.core) return <span className={`jf-tag jf-tag-core-${venue.core.rank === 'A*' ? 'top' : venue.core.rank.toLowerCase()}`}>Rank {venue.core.rank}</span>
  if (venue.kind === 'conference') return <span className="jf-tag jf-tag-plain">Not ranked</span>
  return <span className="jf-tag jf-tag-plain">{venue.scopus ? 'No quartile yet' : 'Open access'}</span>
}

function gradeNote(venue) {
  if (venue.quartile) return venue.quartile_in ? `in ${venue.quartile_in}` : ''
  if (venue.core) return 'in ICORE2026, computer science'
  if (venue.series) return 'Proceedings series'
  return ''
}

/** One match, laid out like a sheet of paper. The whole sheet opens it. */
export default function VenueCard({ venue, place, month, onOpen }) {
  const indexed = venue.scopus || venue.scopus_year
  const first = venue.papers[0]
  return (
    <article className="jf-sheet">
      <p className="jf-sheet-tags">
        <GradeTag venue={venue} />
        <span className="jf-sheet-note">{gradeNote(venue)}</span>
      </p>
      <h3 className="jf-sheet-name">
        <button type="button" onClick={onOpen} aria-haspopup="dialog">
          {venue.name}
        </button>
      </h3>
      {venue.publisher || venue.country ? (
        <p className="jf-sheet-by">{[venue.publisher, venue.country].filter(Boolean).join(', ')}</p>
      ) : null}

      <dl className="jf-facts">
        <div>
          <dt>Scopus</dt>
          <dd className={indexed ? 'is-yes' : 'is-no'}>
            {indexed ? <Check size={14} strokeWidth={2.6} aria-hidden="true" /> : <Minus size={14} aria-hidden="true" />}
            {scopusWords(venue, month)}
          </dd>
        </div>
        {venue.kind === 'journal' ? (
          <>
            <div>
              <dt>Author fee</dt>
              <dd className={venue.fee === 'none' ? 'is-yes' : undefined}>
                {venue.fee_amount.endsWith('INR') ? (
                  <IndianRupee size={14} aria-hidden="true" />
                ) : (
                  <Wallet size={14} aria-hidden="true" />
                )}
                {feeWords(venue)}
              </dd>
            </div>
            <div>
              <dt>Usual wait</dt>
              <dd>
                <Clock3 size={14} aria-hidden="true" />
                {weeksWords(venue.review_weeks)}
              </dd>
            </div>
          </>
        ) : null}
      </dl>

      <div className="jf-why ph-no-capture">
        <p>
          <b>{FIT[venue.fit_label]}.</b>{' '}
          {venue.topics.length ? `Its papers often cover ${listWords(venue.topics)}.` : 'Its papers are on related topics.'}
        </p>
        {first ? (
          <p>
            Similar paper from {first.year}: {first.title}
          </p>
        ) : null}
      </div>
      <p className="jf-sheet-foot" aria-hidden="true">
        <span>Match {place}</span>
        <span className="jf-sheet-open">See details</span>
      </p>
    </article>
  )
}
