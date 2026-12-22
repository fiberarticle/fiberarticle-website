import SourceLogo from './SourceLogo.jsx'

function Tick() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12">
      <circle cx="8" cy="8" r="8" fill="#19a463" />
      <path d="m4.6 8.2 2.2 2.2 4.4-4.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The room behind the search box: a floor and walls drawn in perspective with
 * a few cards hanging in it, each one a fact the finder shows. Decoration
 * only, so screen readers skip it. Built from flat CSS shapes turned in 3D;
 * nothing here is a picture, apart from the sources' own marks.
 */
export default function Room() {
  return (
    <div className="jf-room" aria-hidden="true">
      <div className="jf-room-floor" />
      <div className="jf-room-seams">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="jf-far">
        <i />
        <i />
        <i />
      </div>

      <div className="jf-card3 jf-c-moon" />

      <div className="jf-card3 jf-c-rank">
        <div className="jf-c-rank-face">
          <strong>Q1</strong>
          <span>Top quarter of its subject</span>
        </div>
        <div className="jf-chip3 jf-chip3-logo">
          <SourceLogo id="scimago" height={13} />
        </div>
      </div>

      <div className="jf-card3 jf-c-count">
        <strong>46,000+</strong>
        <span>journals and conferences</span>
        <div>
          {['gold', 'silver', 'bronze', 'stone'].map((metal, place) => (
            <i key={metal} className={`jf-tag jf-${metal}`}>
              Q{place + 1}
            </i>
          ))}
        </div>
      </div>

      <div className="jf-card3 jf-c-match">
        <div className="jf-c-match-face">
          <span>Match 1</span>
          <strong>Very close fit</strong>
        </div>
        <ul>
          <li>
            <Tick /> Scopus indexed
          </li>
          <li>
            <Tick /> Quartile checked
          </li>
          <li>
            <Tick /> Similar papers
          </li>
        </ul>
      </div>

      <div className="jf-card3 jf-c-scopus">
        <SourceLogo id="scopus" height={26} />
        <span>
          <Tick />
          Active
        </span>
      </div>

      <div className="jf-card3 jf-c-logo jf-c-clarivate">
        <SourceLogo id="wos" height={19} />
      </div>
      <div className="jf-card3 jf-c-logo jf-c-openalex">
        <SourceLogo id="openalex" height={17} />
      </div>
      <div className="jf-card3 jf-c-logo jf-c-doaj">
        <SourceLogo id="doaj" height={18} />
      </div>

      <div className="jf-card3 jf-c-cup">
        <svg viewBox="0 0 48 48">
          <path d="M14 8h20v11a10 10 0 0 1-20 0Z" fill="#f3c64f" />
          <path d="M14 8h7v20a10 10 0 0 1-7-9Z" fill="#fbe39a" />
          <path d="M14 11H8v4a7 7 0 0 0 7 7M34 11h6v4a7 7 0 0 1-7 7" fill="none" stroke="#e0a72c" strokeWidth="2.6" />
          <path d="M22 28h4v7h-4Z" fill="#dca02a" />
          <path d="M15 35h18v5H15Z" fill="#b97f1a" />
        </svg>
        <div>
          <strong>A*</strong>
          <span>Top conferences</span>
        </div>
      </div>

      <div className="jf-card3 jf-c-sheet">
        <b />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="jf-card3 jf-c-wait">
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="22" fill="none" stroke="#dfe9e2" strokeWidth="7" />
          <circle cx="32" cy="32" r="22" fill="none" stroke="#3aa572" strokeWidth="7" strokeDasharray="88 139" strokeLinecap="round" transform="rotate(-90 32 32)" />
        </svg>
        <div>
          <span>Usual wait</span>
          <strong>12 weeks</strong>
        </div>
      </div>

      <div className="jf-blocks">
        <i style={{ '--h': 1 }} />
        <i style={{ '--h': 1.7 }} />
        <i style={{ '--h': 2.6 }} />
      </div>

      <div className="jf-coin" />
    </div>
  )
}
