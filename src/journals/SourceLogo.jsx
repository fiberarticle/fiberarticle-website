import { LEARNED_FROM, SOURCES } from './sources.js'

/** A source's own mark, in its own colours, at a height that suits the eye. */
export default function SourceLogo({ id, height = 20 }) {
  const { name, logo } = SOURCES[id] || LEARNED_FROM[id]
  if (!logo) return <span className="jf-logo-text">{name}</span>
  return (
    <img
      className="jf-logo"
      src={logo.src}
      alt={name}
      width={Math.round((logo.width / logo.height) * height)}
      height={height}
      decoding="async"
    />
  )
}
