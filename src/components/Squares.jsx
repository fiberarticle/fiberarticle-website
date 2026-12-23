/* Draws what scatter() laid out (src/lib/scatter.js). Decoration only. */
export default function Squares({ field, className }) {
  return (
    <svg className={`squares ${className}`} viewBox={`0 0 ${field.width} ${field.height}`} aria-hidden="true">
      {field.squares.map((square) => (
        <rect key={`${square.x} ${square.y} ${square.fill}`} {...square} />
      ))}
    </svg>
  )
}
