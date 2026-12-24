import useThumb from './useThumb.js'

/** What is inside a dialog. It scrolls within the round corners. */
export default function CardScroll({ children }) {
  const { area, follow, thumb } = useThumb({ length: 64, inset: 26 })
  return (
    <>
      <div ref={area} className="jf-details-scroll" onScroll={follow}>
        <div className="jf-details-body">{children}</div>
      </div>
      <span {...thumb} />
    </>
  )
}
