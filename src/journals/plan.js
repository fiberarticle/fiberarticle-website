/* The finder comes with the yearly plan and with nothing else. The price is
   kept in step with apps/api/config.py in the app repo, which is what is
   actually charged. */
export const YEARLY_PRICE = '₹4,799'

const APP = 'https://app.fiberarticle.com'

/* The app signs a new visitor up, opens Razorpay with the yearly plan chosen,
   and sends them back here once it is paid. */
export const BUY_URL = `${APP}/checkout?plan=yearly&from=finder`
export const SIGN_IN_URL = `${APP}/sign-in?next=/journals-finder`

/* What was typed waits in this tab while they pay, so nothing is lost. It
   never leaves the browser and is removed the moment it is read back. */
const KEY = 'fa-finder-draft'

export function keepDraft(draft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    // Storage is full or switched off: they paste the text again.
  }
}

export function takeDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY))
    sessionStorage.removeItem(KEY)
    return typeof draft?.text === 'string' ? draft : null
  } catch {
    return null
  }
}
