import { useEffect, useRef } from 'react'
import { Button } from '@radix-ui/themes'
import { ArrowRight, Check, X } from 'lucide-react'

import CardScroll from './CardScroll.jsx'
import { BUY_URL, SIGN_IN_URL, YEARLY_PRICE } from './plan.js'

const INCLUDED = [
  'The Journal Finder, for journals and conferences',
  'Every AI agent in the Fiberarticle app',
  '30 research tasks a month',
]

const WORDS = {
  out: 'Take the yearly plan to see the journals and conferences that fit your paper.',
  none: 'Take the yearly plan to see the journals and conferences that fit your paper.',
  monthly:
    'Your monthly plan does not include it. Move to the yearly plan to open it. Your monthly plan then stops renewing.',
  other:
    'Your account has access to the app, but not through a yearly plan, so the Journal Finder is not included in it.',
}

/** Shown in place of a search to everyone without a running yearly plan.
    standing: out (not signed in), or what the API says the account is
    (billing.finder_standing in the app repo). */
export default function Unlock({ standing, onLeave, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    const box = dialog.current
    if (!standing || !box) return undefined
    const opener = document.activeElement
    box.showModal()
    const { style } = document.documentElement
    const before = style.overflow
    style.overflow = 'hidden'
    return () => {
      style.overflow = before
      box.close()
      opener?.focus({ preventScroll: true })
    }
  }, [standing])

  if (!standing) return null

  return (
    <dialog
      ref={dialog}
      className="jf-details jf-unlock"
      aria-labelledby="jf-unlock-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <CardScroll>
        <button type="button" className="jf-details-close" onClick={onClose} aria-label="Close">
          <X size={20} aria-hidden="true" />
        </button>

        <h2 id="jf-unlock-title">Journal Finder is part of the yearly plan</h2>
        <p>{WORDS[standing] || WORDS.none}</p>

        {standing === 'other' ? (
          <p className="jf-unlock-small">
            Questions? Write to <a href="mailto:admin@fiberarticle.com">admin@fiberarticle.com</a>.
          </p>
        ) : (
          <>
            <p className="jf-unlock-price">
              <strong>{YEARLY_PRICE}</strong> a year
            </p>
            <ul className="jf-unlock-list">
              {INCLUDED.map((item) => (
                <li key={item}>
                  <Check size={17} strokeWidth={2.4} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Button asChild variant="classic" color="green" size="3" radius="large" className="jf-unlock-buy">
              <a href={BUY_URL} onClick={onLeave}>
                {standing === 'monthly' ? 'Move to the yearly plan' : 'Get the yearly plan'}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </Button>
            <p className="jf-unlock-small">Pay by UPI or card. Renews every year. Cancel anytime.</p>
            {standing === 'out' ? (
              <p className="jf-unlock-small">
                Already have the yearly plan?{' '}
                <a href={SIGN_IN_URL} onClick={onLeave}>
                  Sign in
                </a>
              </p>
            ) : null}
          </>
        )}
      </CardScroll>
    </dialog>
  )
}
