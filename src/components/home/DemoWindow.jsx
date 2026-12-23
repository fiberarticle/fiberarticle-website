import { useState } from 'react'

/* The logo's colours, warm ones most often. */
function pick(chance) {
  if (chance > 0.8) return '#4f90e4'
  if (chance > 0.62) return '#ff7db1'
  if (chance > 0.46) return '#50c158'
  return chance > 0.16 ? '#fca91e' : '#c98b4a'
}

/* Small squares scattered round the frame in a few loose groups, some here,
   some there, never the same on both sides. The sequence is seeded, so the
   picture is the same on every visit and on the prerendered page.
   groups: [centre x, centre y, reach x, reach y, how full]. */
function scatter({ cell, size, groups, singles, seed, hides }) {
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
        put(x, y, 0.36 + next() * 0.56)
      }
    }
  }
  for (const [x, y] of singles) put(x, y, 0.5 + next() * 0.4)
  return squares
}

/* Drawn against a frame 1080 by 616 that starts at 140, 40. */
const WIDE = {
  width: 1360,
  height: 696,
  squares: scatter({
    cell: 11,
    size: 7,
    seed: 11,
    groups: [
      [146, 64, 96, 58, 0.62],
      [84, 492.8, 52, 70, 0.5],
      [1250, 258.72, 74, 112, 0.5],
      [1120, 650, 96, 40, 0.58],
    ],
    singles: [
      [36, 190], [70, 250], [104, 330], [30, 420], [250, 14], [330, 26], [930, 12], [1240, 30],
      [1316, 96], [1300, 470], [1262, 540], [1330, 596], [420, 680], [760, 676], [1250, 646],
    ],
    // Nothing behind the frame.
    hides: (x, y) => x > 133 && x < 1220 && y > 33 && y < 656,
  }),
}

/* And here a frame 350 by 202 that starts at 20, 24. */
const PHONE = {
  width: 390,
  height: 256,
  squares: scatter({
    cell: 6,
    size: 4,
    seed: 7,
    groups: [
      [40, 12, 40, 13, 0.6],
      [376, 104, 14, 34, 0.6],
      [300, 240, 46, 11, 0.55],
    ],
    singles: [
      [110, 8], [150, 14], [330, 10], [8, 96], [6, 160], [12, 206], [384, 180], [120, 246], [60, 240],
    ],
    hides: (x, y) => x > 15 && x < 371 && y > 19 && y < 227,
  }),
}

function Squares({ field, className }) {
  return (
    <svg className={`demo-squares ${className}`} viewBox={`0 0 ${field.width} ${field.height}`} aria-hidden="true">
      {field.squares.map((square) => (
        <rect key={`${square.x} ${square.y} ${square.fill}`} {...square} />
      ))}
    </svg>
  )
}

/* The product demo in a thin frame made of tiny squares, dark brown to gold. */
export default function DemoWindow() {
  // The screenshots stay mounted and keep cross-fading until the video is
  // demonstrably playing, so a blocked autoplay, a codec gap or a failed
  // fetch never leaves an empty window.
  const [playing, setPlaying] = useState(false)

  return (
    <div className="demo">
      <Squares field={WIDE} className="demo-squares-wide" />
      <Squares field={PHONE} className="demo-squares-phone" />

      <div className="demo-frame">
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
