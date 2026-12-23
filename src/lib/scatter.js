/* The logo's colours, warm ones most often. */
function pick(chance) {
  if (chance > 0.8) return '#4f90e4'
  if (chance > 0.62) return '#ff7db1'
  if (chance > 0.46) return '#50c158'
  return chance > 0.16 ? '#fca91e' : '#c98b4a'
}

/* Small squares scattered round a box in a few loose groups, some here,
   some there, never the same on both sides. The sequence is seeded, so the
   picture is the same on every visit and on the prerendered page.
   groups: [centre x, centre y, reach x, reach y, how full]. */
export function scatter({ cell, size, groups, singles, seed, hides }) {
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
