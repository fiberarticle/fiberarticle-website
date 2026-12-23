import Squares from '../components/Squares.jsx'
import { scatter } from '../lib/scatter.js'

/* Drawn against the box as it stands on a computer, 768 wide, from 336, 178 to
   1104, 768 (.jf-around-wide in journals.css). */
const WIDE = {
  width: 1440,
  height: 900,
  squares: scatter({
    cell: 11,
    size: 7,
    seed: 11,
    groups: [
      [312, 201.6, 96, 60, 0.62],
      [276, 648.4, 54, 74, 0.5],
      [1156, 417.6, 74, 112, 0.5],
      [1014, 802.4, 96, 38, 0.58],
    ],
    singles: [
      [60, 190], [110, 330], [150, 560], [90, 690], [300, 110], [520, 118], [1010, 112], [1240, 150],
      [1330, 240], [1290, 560], [1360, 690], [1210, 730], [420, 818.4], [640, 824.4], [260, 700],
    ],
    // Nothing behind the box.
    hides: (x, y) => x > 321 && x < 1112 && y > 162 && y < 776,
  }),
}

/* A phone has room only above and below the box, whose height changes with the
   screen. So each strip is drawn by itself and hangs on its own edge. */
const strip = (seed, groups, singles) => ({
  width: 390,
  height: 80,
  squares: scatter({ cell: 6, size: 4, seed, groups, singles, hides: () => false }),
})

const ABOVE = strip(
  11,
  [
    [42, 54, 40, 14, 0.6],
    [350, 50, 34, 12, 0.5],
  ],
  [[120, 34], [200, 58], [268, 30], [160, 12]],
)

const BELOW = strip(
  7,
  [
    [300, 28, 48, 13, 0.55],
    [58, 32, 34, 10, 0.45],
  ],
  [[180, 18], [232, 46], [130, 52], [350, 66]],
)

/** The coloured squares round the search box, as on the home page. */
export default function Around() {
  return (
    <>
      <Squares field={WIDE} className="jf-around-wide" />
      <Squares field={ABOVE} className="jf-around-above" />
      <Squares field={BELOW} className="jf-around-below" />
    </>
  )
}
