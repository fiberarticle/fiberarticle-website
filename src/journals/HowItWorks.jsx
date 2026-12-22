import SourceLogo from './SourceLogo.jsx'

/* Five white cards, each with a small drawing of the step it explains. */

function Describe() {
  return (
    <div className="jf-art jf-art-text">
      <div className="jf-art-bar">
        <b>Your study</b>
        <i />
        <i />
        <i />
      </div>
      <p>
        We tested how <mark>fly ash changes the strength of recycled concrete</mark> after 28 and 90 days of curing.
      </p>
      <span />
      <span />
    </div>
  )
}

function Lists() {
  return (
    <div className="jf-art jf-art-cloud">
      <svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid meet">
        <defs>
          <filter id="jf-cloud" x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#8f99ad" floodOpacity="0.28" />
          </filter>
        </defs>
        <path
          filter="url(#jf-cloud)"
          fill="#fff"
          d="M62 142c-24 0-42-15-42-35 0-17 12-29 28-33 1-22 18-37 40-37 9 0 17 3 23 8 9-15 24-24 42-24 24 0 43 16 48 38 6-4 12-5 19-5 20 0 35 13 38 31 14 4 24 14 24 27 0 17-15 30-35 30Z"
        />
      </svg>
      <div className="jf-art-logos">
        <span>
          <SourceLogo id="scopus" height={20} />
        </span>
        <span>
          <SourceLogo id="scimago" height={15} />
        </span>
        <span>
          <SourceLogo id="doaj" height={14} />
        </span>
      </div>
    </div>
  )
}

const PIECE =
  'M0 0h34c-4-6-5-9-5-13 0-8 6-13 13-13s13 5 13 13c0 4-1 7-5 13h34v34c6-4 9-5 13-5 8 0 13 6 13 13s-5 13-13 13c-4 0-7-1-13-5v34H50c4 6 5 9 5 13 0 8-6 13-13 13s-13-5-13-13c0-4 1-7 5-13H0V50c-6 4-9 5-13 5-8 0-13-6-13-13s5-13 13-13c4 0 7 1 13 5Z'

function Puzzle() {
  return (
    <div className="jf-art">
      <svg viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="jf-piece" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7db0fb" />
            <stop offset="1" stopColor="#2f73ea" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="#e3e5ea" strokeWidth="1.6">
          {[-1, 0, 1, 2, 3].map((x) =>
            [-1, 0, 1, 2].map((y) =>
              (x + y) % 2 === 0 ? <path key={`${x}${y}`} d={PIECE} transform={`translate(${x * 84 + 12} ${y * 84 + 8})`} /> : null,
            ),
          )}
        </g>
        <path
          d={PIECE}
          transform="translate(152 52) rotate(14 42 42)"
          fill="url(#jf-piece)"
          stroke="#2a66d2"
          strokeWidth="1"
          style={{ filter: 'drop-shadow(0 9px 10px rgba(38, 84, 170, .32))' }}
        />
      </svg>
    </div>
  )
}

function Proof() {
  return (
    <div className="jf-art">
      <svg viewBox="0 0 420 190" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="jf-arc" cx="50%" cy="100%" r="100%">
            <stop offset="0" stopColor="#cfe2ff" stopOpacity="0.2" />
            <stop offset="1" stopColor="#a9ccff" stopOpacity="0.65" />
          </radialGradient>
          <linearGradient id="jf-lens" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5b5f66" />
            <stop offset="1" stopColor="#17181b" />
          </linearGradient>
        </defs>
        <path d="M56 190a154 154 0 0 1 308 0Z" fill="url(#jf-arc)" stroke="#6ba5f5" strokeWidth="1.2" />
        <path d="M88 190a122 122 0 0 1 244 0Z" fill="#fff" fillOpacity="0.4" stroke="#a9ccff" strokeWidth="1" />
        <g style={{ filter: 'drop-shadow(0 6px 12px rgba(70, 86, 116, .22))' }}>
          <path d="M136 56h112l38 38v100H136Z" fill="#fff" />
          <path d="M248 56v32c0 4 2 6 6 6h32Z" fill="#eceff4" />
        </g>
        <g fill="#e8ebf0">
          <rect x="152" y="74" width="42" height="6" rx="3" />
          <rect x="198" y="74" width="34" height="6" rx="3" />
          <rect x="152" y="92" width="70" height="6" rx="3" />
          <rect x="196" y="112" width="74" height="6" rx="3" />
          <rect x="196" y="130" width="56" height="6" rx="3" />
          <rect x="152" y="148" width="118" height="6" rx="3" />
          <rect x="152" y="166" width="86" height="6" rx="3" />
        </g>
        <g transform="rotate(38 146 116)">
          <rect x="139" y="142" width="14" height="46" rx="6" fill="url(#jf-lens)" />
          <circle cx="146" cy="116" r="27" fill="#fff" fillOpacity="0.72" stroke="#c9ced6" strokeWidth="5" />
          <circle cx="146" cy="116" r="27" fill="none" stroke="#8b919b" strokeWidth="1" />
        </g>
        <g fill="#fff">
          <path d="m96 118 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
          <path d="m318 96 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" />
        </g>
      </svg>
    </div>
  )
}

function Sealed() {
  return (
    <div className="jf-art">
      <svg viewBox="0 0 420 190" preserveAspectRatio="xMidYMax slice">
        <defs>
          <radialGradient id="jf-wax" cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor="#f2616a" />
            <stop offset="0.6" stopColor="#d32a35" />
            <stop offset="1" stopColor="#a5141f" />
          </radialGradient>
          <linearGradient id="jf-inside" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e6f0ff" />
            <stop offset="1" stopColor="#9fc6fb" />
          </linearGradient>
        </defs>
        <path d="M94 94 210 22l116 72v96H94Z" fill="url(#jf-inside)" stroke="#dfe5ee" />
        <g style={{ filter: 'drop-shadow(0 3px 6px rgba(70, 86, 116, .18))' }}>
          <rect x="126" y="54" width="168" height="120" rx="7" fill="#fff" transform="rotate(-4 210 110)" />
        </g>
        <g fill="#e8ebf0" transform="rotate(-4 210 110)">
          <rect x="142" y="70" width="86" height="6" rx="3" />
          <rect x="142" y="86" width="132" height="6" rx="3" />
          <rect x="142" y="102" width="112" height="6" rx="3" />
        </g>
        <g style={{ filter: 'drop-shadow(0 -2px 8px rgba(70, 86, 116, .16))' }}>
          <path d="M94 94 200 160q10 6 20 0L326 94v100H94Z" fill="#fff" stroke="#eceff4" />
        </g>
        <path d="M94 194 186 146M326 194 234 146" stroke="#eceff4" strokeWidth="1.5" />
        <g style={{ filter: 'drop-shadow(0 4px 5px rgba(140, 20, 30, .35))' }}>
          <path
            fill="url(#jf-wax)"
            d="M210 126c7-3 12 2 18 4s8 8 8 14 5 10 2 17-9 7-13 12-11 4-17 3-12 1-16-4-9-8-8-15-3-12 2-18 11-6 14-9 6-3 10-4Z"
          />
          <path d="M203 151v-4a7 7 0 0 1 14 0v4m-16 0h18v13h-18Z" fill="none" stroke="#8f0f19" strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  )
}

const CARDS = [
  {
    art: Describe,
    title: 'Say what you studied',
    text: 'A few plain lines are enough. Your full abstract gives closer matches.',
  },
  {
    art: Lists,
    title: 'Only from the official lists',
    text: 'If a journal is not on the current Scopus list or on DOAJ, we do not show it.',
  },
  {
    art: Puzzle,
    title: 'Matched by what they publish',
    text: 'We compare your words with millions of recent papers, not with journal names.',
    wide: false,
  },
  {
    art: Proof,
    title: 'Every match shows its reason',
    text: 'See the topics you share, similar papers it printed, and the source and date of every fact.',
    wide: true,
  },
  {
    art: Sealed,
    title: 'Your paper stays yours',
    text: 'Your file is read on your own device. We match the text once, and do not store it or share it.',
    wide: true,
  },
]

export default function HowItWorks() {
  return (
    <section className="jf-how" aria-labelledby="jf-how-title">
      <div className="jf-wrap">
        <h2 id="jf-how-title">How the finder works</h2>
        <ul className="jf-bento">
          {CARDS.map(({ art: Art, title, text, wide }) => (
            <li key={title} className={wide ? 'is-wide' : undefined}>
              <div className="jf-art-box" aria-hidden="true">
                <Art />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
