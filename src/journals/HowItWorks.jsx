import SourceLogo from './SourceLogo.jsx'

/* Five white cards, each with a small drawing of the step it explains. */

/* The top of a real article written by Fiberarticle, 800 by 700. */
const PAPER = '/journals/paper.webp'

function Describe() {
  return (
    <div className="jf-art jf-art-text">
      <div className="jf-art-bar">
        <b>Your study</b>
      </div>
      <p>
        We tested how <mark>fly ash changes the strength of recycled concrete</mark> after 28 and 90 days of curing.
        Mixes with 10, 20 and 30 percent fly ash were compared for strength, water absorption and chloride penetration.
      </p>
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
          <linearGradient id="jf-grip">
            <stop offset="0" stopColor="#5d5550" />
            <stop offset="0.55" stopColor="#2f2926" />
            <stop offset="1" stopColor="#1d1917" />
          </linearGradient>
          <linearGradient id="jf-collar">
            <stop offset="0" stopColor="#8f867e" />
            <stop offset="0.38" stopColor="#e9e4de" />
            <stop offset="0.7" stopColor="#a39a91" />
            <stop offset="1" stopColor="#6f675f" />
          </linearGradient>
          <radialGradient id="jf-glass-shade" cy="56%">
            <stop offset="0.78" stopColor="#1e1814" stopOpacity="0" />
            <stop offset="1" stopColor="#1e1814" stopOpacity="0.26" />
          </radialGradient>
          <clipPath id="jf-glass-clip">
            <circle r="37" />
          </clipPath>
        </defs>
        <path d="M56 190a154 154 0 0 1 308 0Z" fill="url(#jf-arc)" stroke="#6ba5f5" strokeWidth="1.2" />
        <path d="M88 190a122 122 0 0 1 244 0Z" fill="#fff" fillOpacity="0.4" stroke="#a9ccff" strokeWidth="1" />
        <g style={{ filter: 'drop-shadow(0 6px 12px rgba(70, 86, 116, .28))' }}>
          <rect x="120" y="42" width="186" height="190" rx="1.5" fill="#f4f5f7" transform="rotate(3.4 213 150)" />
          <rect x="118" y="38" width="186" height="190" rx="1.5" fill="#fff" />
        </g>
        <image href={PAPER} x="118" y="38" width="186" height="162.75" />

        {/* The magnifying glass of the home page (.agent-lens in global.css),
            in the same colours and proportions. It holds the page once more,
            2.3 times larger, exactly over the spot it covers. */}
        <g transform="translate(141 105)">
          <g transform="rotate(-45)" style={{ filter: 'drop-shadow(0 3px 4px rgba(40, 30, 20, .42))' }}>
            <path d="M-4.3 38h8.6v37a4.3 4.3 0 0 1-8.6 0Z" fill="url(#jf-grip)" />
            <rect x="-4.3" y="38" width="8.6" height="7.4" rx="1.2" fill="url(#jf-collar)" />
          </g>
          <circle r="39" fill="#fff" />
          <g clipPath="url(#jf-glass-clip)">
            <image href={PAPER} width="186" height="162.75" transform="scale(2.3) translate(-23 -67)" />
            <circle r="39" fill="url(#jf-glass-shade)" />
          </g>
          <circle r="37.25" fill="none" stroke="#3b3532" strokeWidth="3.5" />
          <circle r="35.1" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" />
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
          <linearGradient id="jf-inside" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e6f0ff" />
            <stop offset="1" stopColor="#9fc6fb" />
          </linearGradient>
        </defs>
        <path d="M94 94 210 22l116 72v96H94Z" fill="url(#jf-inside)" stroke="#dfe5ee" />
        <g transform="rotate(-4 210 110)" style={{ filter: 'drop-shadow(0 3px 6px rgba(70, 86, 116, .26))' }}>
          <rect x="122" y="42" width="176" height="150" rx="1.5" fill="#fff" />
          <image href={PAPER} x="122" y="42" width="176" height="154" />
        </g>
        <g style={{ filter: 'drop-shadow(0 -2px 8px rgba(70, 86, 116, .16))' }}>
          <path d="M94 94 200 160q10 6 20 0L326 94v100H94Z" fill="#fff" stroke="#eceff4" />
        </g>
        <path d="M94 194 186 146M326 194 234 146" stroke="#eceff4" strokeWidth="1.5" />
        <image
          href="/journals/seal.webp"
          x="177"
          y="116"
          width="68"
          height="68"
          style={{ filter: 'drop-shadow(0 4px 4px rgba(70, 12, 18, .42))' }}
        />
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
        <h2 id="jf-how-title">How this feature works</h2>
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
