import { useState } from 'react'

/* The logo's colours, warm ones most often. */
function pick(chance) {
  if (chance > 0.8) return '#4f90e4'
  if (chance > 0.62) return '#ff7db1'
  if (chance > 0.46) return '#50c158'
  return chance > 0.16 ? '#fca91e' : '#c98b4a'
}

/* Small squares scattered round the window in a few loose groups, some here,
   some there, never the same on both sides. The sequence is seeded, so the
   picture is the same on every visit and on the prerendered page.
   groups: [centre x, centre y, reach x, reach y, how full]. */
function scatter({ cell, size, groups, singles, seed, hides, pane }) {
  let state = seed
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647
  const squares = []
  const put = (atX, atY, opacity) => {
    const fill = pick(next())
    const x = Math.round(atX / cell) * cell
    const y = Math.round(atY / cell) * cell
    if (hides(x, y)) return
    squares.push({ x, y, width: size, height: size, fill, opacity: Number(opacity.toFixed(2)) })
  }
  for (const [cx, cy, rx, ry, full] of groups) {
    const bend = next() * 6
    for (let x = cx - rx; x <= cx + rx; x += cell) {
      for (let y = cy - ry; y <= cy + ry; y += cell) {
        const dx = (x - cx) / rx
        const dy = (y - cy) / ry
        const far = Math.hypot(dx, dy) * (1 + 0.32 * Math.sin(3 * Math.atan2(dy, dx) + bend))
        if (far > 1 || next() > full * (1 - far * 0.75)) continue
        put(x, y, 0.34 + next() * 0.56)
      }
    }
  }
  for (const [x, y] of singles) put(x, y, 0.5 + next() * 0.4)
  return pane ? squares.map((square) => throughGlass(square, pane)) : squares
}

/* A square behind the clear frame is seen through its rounded edge, which
   pulls it wide. Drawn that way once, rather than with a live filter that
   would run again on every frame of the video above it. */
function throughGlass(square, { left, right, top, bottom, thick }) {
  const { x, y } = square
  if (y < top || y > bottom) return square
  if (x >= left && x < left + thick) return { ...square, x: left + 4, width: thick - 4, bent: true }
  if (x <= right && x > right - thick) return { ...square, x: right - thick, width: thick - 4, bent: true }
  return square
}

/* Drawn against a window 1080 wide that starts at 140, 36. */
const WIDE = {
  width: 1360,
  height: 770,
  squares: scatter({
    cell: 11,
    size: 7,
    seed: 11,
    groups: [
      [118, 70, 78, 58, 0.62],
      [84, 560, 52, 74, 0.5],
      [1268, 300, 62, 120, 0.5],
      [1100, 742, 86, 24, 0.55],
    ],
    singles: [
      [36, 190], [70, 250], [108, 330], [30, 420], [250, 18], [330, 30], [930, 16], [1240, 40],
      [1316, 96], [1300, 480], [1252, 560], [1330, 640], [420, 752], [760, 748], [1230, 712],
    ],
    // Nothing behind the three dots or the video itself.
    hides: (x, y) => (x > 138 && x < 232 && y > 38 && y < 92) || (x > 158 && x < 1200 && y > 92 && y < 700),
    pane: { left: 140, right: 1220, top: 60, bottom: 690, thick: 18 },
  }),
}

const PHONE = {
  width: 390,
  height: 290,
  squares: scatter({
    cell: 6,
    size: 4,
    seed: 7,
    groups: [
      [40, 14, 40, 13, 0.6],
      [362, 120, 16, 34, 0.5],
      [300, 276, 46, 10, 0.55],
    ],
    singles: [
      [110, 8], [150, 14], [330, 10], [8, 110], [6, 190], [14, 236], [384, 210], [120, 278], [60, 274],
    ],
    hides: (x, y) => x > 22 && x < 366 && y > 24 && y < 254,
  }),
}

function Squares({ field, className }) {
  return (
    <svg className={`demo-squares ${className}`} viewBox={`0 0 ${field.width} ${field.height}`} aria-hidden="true">
      {field.squares.map(({ bent, ...square }) => (
        <rect key={`${square.x} ${square.y} ${square.fill}`} className={bent ? 'is-bent' : undefined} {...square} />
      ))}
    </svg>
  )
}

/* The product demo in a browser window of clear glass: one edge that catches
   the light in colours, and nothing filled in, so the page shows through. */
export default function DemoWindow() {
  // The screenshots stay mounted and keep cross-fading until the video is
  // demonstrably playing, so a blocked autoplay, a codec gap or a failed
  // fetch never leaves an empty window.
  const [playing, setPlaying] = useState(false)

  return (
    <div className="demo">
      <Squares field={WIDE} className="demo-squares-wide" />
      <Squares field={PHONE} className="demo-squares-phone" />

      <div className="demo-window">
        <div className="demo-bar" aria-hidden="true">
          <span className="demo-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="demo-address">
            <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="3" y="7" width="10" height="7" rx="1.8" />
              <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" />
            </svg>
            app.fiberarticle.com
          </span>
        </div>

        <div className={`demo-screen${playing ? ' is-video' : ''}`}>
          <div className="hero-slideshow" aria-hidden="true">
            {['image-1', 'image-2', 'image-3'].map((name) => (
              <img key={name} className="hero-slide" src={`/product-screenshots/${name}.webp`} alt="" />
            ))}
          </div>

          {/* Looping silently, with no controls. muted + playsInline are what
              let iOS and Android autoplay it at all; one H.264 source on
              purpose, since it has hardware decoding on every device. */}
          <video
            className="hero-video"
            src="/hero/demo.mp4"
            poster="/hero/demo-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setPlaying(true)}
            onError={() => setPlaying(false)}
          />
        </div>
      </div>
    </div>
  )
}
