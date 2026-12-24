import { useLayoutEffect, useRef, useState } from 'react'

/** Our own scroll bar: a short thumb with no track, shown while the pointer is
    over the box (.jf-thumb in journals.css). The browser's own bar is hidden.
    length: of the thumb. inset: how far it keeps from the top and the bottom.
    again: anything that changes how much there is to scroll. */
export default function useThumb({ length, inset, again }) {
  const area = useRef(null)
  const thumb = useRef(null)
  const [scrolls, setScrolls] = useState(false)

  function follow() {
    const { scrollTop, scrollHeight, clientHeight } = area.current
    const room = scrollHeight - clientHeight
    setScrolls(room > 2)
    thumb.current.style.top = `${(scrollTop / Math.max(1, room)) * (clientHeight - length - inset * 2) + inset}px`
  }

  useLayoutEffect(follow, [again, length, inset])

  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined
    const watch = new ResizeObserver(follow)
    watch.observe(area.current)
    for (const inside of area.current.children) watch.observe(inside)
    return () => watch.disconnect()
  }, [length, inset])

  /* The thumb lies beside what scrolls, so the wheel is passed on. Some browsers
     pass it on too and it would count twice, so theirs is stopped, which React's
     own onWheel cannot do. */
  useLayoutEffect(() => {
    const grip = thumb.current
    const wheel = (event) => {
      if (event.ctrlKey) return
      event.preventDefault()
      area.current.scrollTop += event.deltaY * (event.deltaMode === 1 ? 16 : 1)
    }
    grip.addEventListener('wheel', wheel, { passive: false })
    return () => grip.removeEventListener('wheel', wheel)
  }, [])

  function drag(event) {
    event.preventDefault()
    const box = area.current
    const from = { y: event.clientY, top: box.scrollTop }
    const each = (box.scrollHeight - box.clientHeight) / Math.max(1, box.clientHeight - length - inset * 2)
    const grip = event.currentTarget
    grip.setPointerCapture(event.pointerId)
    grip.onpointermove = (move) => {
      box.scrollTop = from.top + (move.clientY - from.y) * each
    }
    grip.onlostpointercapture = () => {
      grip.onpointermove = null
    }
  }

  return {
    area,
    follow,
    thumb: {
      ref: thumb,
      className: 'jf-thumb',
      style: { height: length },
      hidden: !scrolls,
      'aria-hidden': true,
      onPointerDown: drag,
    },
  }
}
