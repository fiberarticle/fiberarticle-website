import { useEffect, useRef } from 'react'
import { ExternalLink, X } from 'lucide-react'

import CardScroll from './CardScroll.jsx'
import { GradeTag } from './VenueCard.jsx'
import SourceLogo from './SourceLogo.jsx'
import { FIT, feeWords, listWords, scopusWords, weeksWords } from './format.js'

const LANGUAGE = new Intl.DisplayNames(['en'], { type: 'language' })

/* DOAJ writes languages as codes or names, in capitals or not. */
function languages(text) {
  return text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (!/^[A-Za-z]{2}$/.test(part)) return part
      try {
        return LANGUAGE.of(part.toLowerCase())
      } catch {
        return part
      }
    })
    .slice(0, 6)
    .join(', ')
}

function Fact({ label, source, children }) {
  return (
    <div className="jf-fact">
      <dt>{label}</dt>
      <dd>
        {children}
        {source ? <small>{source}</small> : null}
      </dd>
    </div>
  )
}

/** Everything known about one match, each fact with where it came from. */
export default function Details({ venue, sources, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    const box = dialog.current
    if (!venue || !box) return undefined
    const opener = document.activeElement
    box.showModal()
    const { style } = document.documentElement
    const before = style.overflow
    style.overflow = 'hidden'
    return () => {
      style.overflow = before
      box.close()
      opener?.focus({ preventScroll: true })
    }
  }, [venue])

  if (!venue) return null

  const journal = venue.kind === 'journal'
  const checks = [
    ['scopus', venue.links.scopus],
    ['scimago', venue.links.scimago],
    ['wos', venue.links.wos],
    ['doaj', venue.links.doaj],
  ].filter(([, url]) => url)

  return (
    <dialog
      ref={dialog}
      className="jf-details"
      aria-labelledby="jf-details-name"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <CardScroll>
        <button type="button" className="jf-details-close" onClick={onClose} aria-label="Close">
          <X size={20} aria-hidden="true" />
        </button>

        <p className="jf-sheet-tags">
          <GradeTag venue={venue} />
          <span className="jf-sheet-note">{FIT[venue.fit_label]}</span>
        </p>
        <h2 id="jf-details-name">{venue.name}</h2>
        <p className="jf-sheet-by">
          {[venue.publisher, venue.country, venue.issn.length ? `ISSN ${venue.issn.join(', ')}` : '']
            .filter(Boolean)
            .join(', ')}
        </p>

        {venue.series ? (
          <p className="jf-note">
            This is a proceedings series. It prints papers from many conferences, so you reach it by presenting at one
            of them, not by sending your paper here.
          </p>
        ) : null}

        <div className="jf-details-links">
          {venue.url ? (
            <a className="jf-button jf-button-dark" href={venue.url} target="_blank" rel="noopener noreferrer">
              {journal ? 'Journal website' : 'Conference website'} <ExternalLink size={15} aria-hidden="true" />
            </a>
          ) : null}
          {venue.links.guide ? (
            <a className="jf-button" href={venue.links.guide} target="_blank" rel="noopener noreferrer">
              Guide for authors <ExternalLink size={15} aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <h3>Why it fits</h3>
        <p className="ph-no-capture">
          {venue.topics.length
            ? `Its papers often cover ${listWords(venue.topics)}, like yours.`
            : 'Its papers are on topics close to yours.'}
        </p>
        {venue.papers.length ? (
          <>
            <p className="jf-papers-title">Similar papers it printed:</p>
            <ul className="jf-papers">
              {venue.papers.map((paper) => (
                <li key={paper.doi}>
                  <a href={`https://doi.org/${encodeURI(paper.doi)}`} target="_blank" rel="noopener noreferrer">
                    {paper.title}
                  </a>{' '}
                  <small>{paper.year}</small>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <h3>The facts</h3>
        <dl className="jf-fact-list">
          {journal ? (
            <Fact label="Quartile" source={venue.quartile ? `SCImago, ${sources.scimago} ranking` : ''}>
              {venue.quartile ? (
                <ul className="jf-cats">
                  {venue.categories.map((category) => (
                    <li key={category.name}>
                      {category.quartile ? <b>{category.quartile}</b> : null} {category.name}
                    </li>
                  ))}
                </ul>
              ) : (
                `Not in the SCImago ${sources.scimago} ranking`
              )}
            </Fact>
          ) : null}
          {venue.core ? (
            <Fact label="Rank" source="ICORE2026, computer science conferences">
              {venue.core.rank} ({venue.core.acronym})
            </Fact>
          ) : journal ? null : (
            <Fact label="Rank" source="ICORE2026 covers computer science only">
              Not ranked
            </Fact>
          )}
          <Fact label="Scopus" source={`Scopus source list, ${sources.scopus}`}>
            {scopusWords(venue, sources.scopus)}
          </Fact>
          {journal ? (
            <>
              <Fact label="Author fee" source={venue.open_access ? `DOAJ, ${sources.doaj}` : ''}>
                {venue.links.fees ? (
                  <a href={venue.links.fees} target="_blank" rel="noopener noreferrer">
                    {feeWords(venue)}
                  </a>
                ) : (
                  feeWords(venue)
                )}
                {venue.fee_waiver ? '. Offers a waiver to some authors' : ''}
                {venue.open_access ? '' : '. Check the fee on the journal website'}
              </Fact>
              {venue.open_access ? (
                <>
                  <Fact label="Usual wait" source={`DOAJ, ${sources.doaj}`}>
                    {weeksWords(venue.review_weeks)}
                    {venue.review_weeks ? ' from sending to publishing' : ''}
                  </Fact>
                  {venue.review ? <Fact label="Peer review">{venue.review}</Fact> : null}
                  {venue.languages ? <Fact label="Languages">{languages(venue.languages)}</Fact> : null}
                </>
              ) : null}
            </>
          ) : null}
        </dl>

        {checks.length ? (
          <>
            <h3>Check it yourself</h3>
            <p>Open its page on the official list before you send your paper.</p>
            <div className="jf-checks">
              {checks.map(([id, url]) => (
                <a key={id} href={url} target="_blank" rel="noopener noreferrer">
                  <SourceLogo id={id} height={id === 'scimago' ? 22 : id === 'scopus' ? 24 : 18} />
                  {id === 'wos' ? <span>Master Journal List</span> : null}
                </a>
              ))}
            </div>
          </>
        ) : null}
      </CardScroll>
    </dialog>
  )
}
