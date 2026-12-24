/**
 * Whether this visitor is signed in to the app, so that the site says "Home"
 * to them and "Sign up" to everyone else.
 *
 * The answer is kept as an attribute on <html>, and the style sheet shows the
 * right word (.for-guests, .for-members). A line in index.html puts back the
 * last answer before the first paint, so nobody sees the wrong word flash by.
 */
const API = import.meta.env.VITE_FINDER_API || 'https://app.fiberarticle.com'
const KEY = 'fa:signed-in'
const FRESH = 30 * 1000

let asked = 0

function remember(signedIn) {
  document.documentElement.toggleAttribute('data-signed-in', signedIn)
  try {
    if (signedIn) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    // Storage is off: the answer holds for this page only.
  }
}

async function ask() {
  if (Date.now() - asked < FRESH) return
  asked = Date.now()
  try {
    const reply = await fetch(`${API}/api/finder-pass`, { credentials: 'include' })
    if (reply.ok) remember(Boolean((await reply.json()).pass))
  } catch {
    // Offline: the last answer stays.
    asked = 0
  }
}

export function watchSignIn() {
  ask()
  // They may have signed in or out in another tab.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') ask()
  })
}
