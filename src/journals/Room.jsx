import SourceLogo from './SourceLogo.jsx'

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

      <div className="jf-card3 jf-c-radar">
        <svg viewBox="0 0 120 120">
          <g fill="none" stroke="#c9b9ae" strokeWidth="0.8">
            <path d="M60 14 104 46 87 98 33 98 16 46Z" />
            <path d="M60 32 87 52 76 84 44 84 33 52Z" />
            <path d="M60 60V14M60 60 104 46M60 60 87 98M60 60 33 98M60 60 16 46" />
          </g>
          <path d="M60 22 92 50 78 86 40 88 28 50Z" fill="#7d8df0" fillOpacity="0.55" />
          <path d="M60 60 92 50 78 86Z" fill="#58c08a" fillOpacity="0.75" />
          <path d="M60 60 28 50 60 22Z" fill="#f08bc0" fillOpacity="0.7" />
        </svg>
      </div>

      <div className="jf-card3 jf-c-fee">
        <div className="jf-c-fee-face">
          <span>Author fee</span>
          <strong>None</strong>
          <i />
          <i />
        </div>
        <div className="jf-chip3 jf-chip3-blue">Open access</div>
      </div>

      <div className="jf-card3 jf-c-scopus">
        <SourceLogo id="scopus" height={26} />
        <span>
          <svg viewBox="0 0 16 16" width="12" height="12">
            <circle cx="8" cy="8" r="8" fill="#19a463" />
            <path d="m4.6 8.2 2.2 2.2 4.4-4.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
          Active
        </span>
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
          <i />
          <i />
          <i />
        </div>
      </div>

      <div className="jf-blocks">
        <i style={{ '--h': 1 }} />
        <i style={{ '--h': 1.7 }} />
        <i style={{ '--h': 2.6 }} />
      </div>

      <div className="jf-coin" />
      <div className="jf-card3 jf-c-doaj">
        <SourceLogo id="doaj" height={18} />
      </div>
    </div>
  )
}
