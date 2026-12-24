import { useEffect, useRef, useState } from 'react'

import Squares from '../Squares.jsx'
import { scatter } from '../../lib/scatter.js'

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

const FULL = '/hero/demo.mp4'
const LIGHTER = '/hero/demo-1080.mp4'

/* The product demo in a thin frame made of tiny squares, dark brown to gold. */
export default function DemoWindow() {
  const video = useRef(null)
  // The first frame of the film lies under it until it is demonstrably
  // playing, so the start is not visible and nobody waits before an empty
  // window. Only when no copy can be played do the screenshots take over.
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = video.current
    if (!el) return undefined
    // It may have started before this script was there.
    if (!el.paused && el.readyState >= 3) setPlaying(true)

    // Battery savers and some TVs do not start a video by themselves. The
    // first touch, click, key or return to the page does it.
    const start = () => {
      if (el.paused) el.play().catch(() => {})
    }
    const back = () => document.visibilityState === 'visible' && start()
    start()
    const wakes = ['pointerdown', 'touchend', 'keydown']
    wakes.forEach((name) => window.addEventListener(name, start, { passive: true }))
    document.addEventListener('visibilitychange', back)

    // Some devices say that they can play the large copy and then drop its
    // frames. They get the lighter one, from the same place in the film.
    let before = null
    const watch = setInterval(() => {
      const now = el.getVideoPlaybackQuality?.()
      if (!now || el.paused || document.visibilityState !== 'visible') {
        before = null
        return
      }
      if (before) {
        const shown = now.totalVideoFrames - before.totalVideoFrames
        const lost = now.droppedVideoFrames - before.droppedVideoFrames
        if (shown > 60 && lost / shown > 0.2 && el.currentSrc.endsWith(FULL)) {
          clearInterval(watch)
          const at = el.currentTime
          el.src = LIGHTER
          el.currentTime = at
          el.play().catch(() => {})
          return
        }
      }
      before = now
    }, 2500)

    return () => {
      clearInterval(watch)
      wakes.forEach((name) => window.removeEventListener(name, start))
      document.removeEventListener('visibilitychange', back)
    }
  }, [])

  return (
    <div className="demo">
      <Squares field={WIDE} className="demo-squares-wide" />
      <Squares field={PHONE} className="demo-squares-phone" />

      <div className="demo-frame">
        <div className={`demo-screen${playing && !failed ? ' is-video' : ''}`}>
          {failed ? (
            <div className="hero-slideshow" aria-hidden="true">
              {['image-1', 'image-2', 'image-3'].map((name) => (
                <img key={name} className="hero-slide" src={`/product-screenshots/${name}.webp`} alt="" />
              ))}
            </div>
          ) : (
            <img className="hero-first" src="/hero/demo-poster.webp" alt="" fetchPriority="high" decoding="async" />
          )}

          {/* Looping silently, with no controls. muted + playsInline are what
              let iOS and Android autoplay it at all. H.264 has hardware
              decoding on every device. The codec names let a browser skip a
              copy that its decoder cannot play, before it loads anything:
              avc1.640033 is 1440p at 60 frames, avc1.64002a is 1080p at 60. */}
          <video
            ref={video}
            className="hero-video"
            poster="/hero/demo-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={() => setPlaying(true)}
          >
            <source src={LIGHTER} type='video/mp4; codecs="avc1.64002a"' media="(max-width: 767px)" />
            <source src={FULL} type='video/mp4; codecs="avc1.640033"' />
            <source src={LIGHTER} type="video/mp4" onError={() => setFailed(true)} />
          </video>
        </div>
      </div>
    </div>
  )
}
