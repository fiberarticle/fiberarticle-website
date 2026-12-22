import { useId, useRef } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { ScrollArea, Select } from 'radix-ui'

import { number } from './format.js'

/* Radix keeps the empty value for "nothing chosen yet", so "Any" needs one of
   its own. */
const ANY = 'any'

function Row({ value, text, count }) {
  return (
    <Select.Item value={value} className="jf-menu-row">
      <Select.ItemText>{text}</Select.ItemText>
      {count ? <span className="jf-menu-count">{number(count)}</span> : null}
      <Select.ItemIndicator className="jf-menu-tick">
        <Check size={16} strokeWidth={2.4} aria-hidden="true" />
      </Select.ItemIndicator>
    </Select.Item>
  )
}

/** One filter: a label over a Radix select. `options` are [value, text] or
    [value, text, count]; the empty value stands for `any`. */
export default function Pick({ label, value, onChange, options, any }) {
  const id = useId()
  const area = useRef(null)

  // The thumb is short whatever the length of the list, so it is told how far
  // along the list is and stands there.
  function follow(event) {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget
    area.current?.style.setProperty('--at', scrollTop / Math.max(1, scrollHeight - clientHeight))
  }

  return (
    <div className="jf-pick">
      <label htmlFor={id}>{label}</label>
      <Select.Root value={value || ANY} onValueChange={(next) => onChange(next === ANY ? '' : next)}>
        <Select.Trigger id={id} className="jf-pick-box">
          <span className="jf-pick-value">
            <Select.Value />
          </span>
          <Select.Icon className="jf-pick-icon">
            <ChevronDown size={16} aria-hidden="true" />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content className="jf-menu" position="popper" sideOffset={8} collisionPadding={12}>
            <ScrollArea.Root ref={area} className="jf-menu-area" type="hover" scrollHideDelay={250}>
              <Select.Viewport asChild>
                <ScrollArea.Viewport className="jf-menu-view" onScroll={follow}>
                  <Row value={ANY} text={any} />
                  {options.map(([key, text, count]) => (
                    <Row key={key} value={String(key)} text={text} count={count} />
                  ))}
                </ScrollArea.Viewport>
              </Select.Viewport>
              <ScrollArea.Scrollbar className="jf-menu-bar" orientation="vertical">
                <ScrollArea.Thumb className="jf-menu-thumb" />
              </ScrollArea.Scrollbar>
            </ScrollArea.Root>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}
