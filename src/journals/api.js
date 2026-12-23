/**
 * The finder's own service. It is the only thing this page talks to. It sends
 * the text in the box and a pass that says who is signed in to the app: a file
 * someone picks is read in the browser (see readFile.js) and never leaves the
 * device.
 */
const API = import.meta.env.VITE_FINDER_API || 'https://app.fiberarticle.com'

export const MAX_TEXT = 12000

export class FinderError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.status = status
  }
}

const OFFLINE = 'We could not reach the finder. Check your internet connection and try again.'

/* One request, given up on when the connection is dead instead of spinning
   for ever. */
async function call(path, options, signal) {
  const patience = new AbortController()
  const timer = setTimeout(() => patience.abort(), 25000)
  const stop = () => patience.abort()
  signal?.addEventListener('abort', stop)
  try {
    const reply = await fetch(`${API}${path}`, { credentials: 'omit', ...options, signal: patience.signal })
    return { reply, body: await reply.json().catch(() => null) }
  } catch (error) {
    if (signal?.aborted) throw error
    throw new FinderError(OFFLINE)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', stop)
  }
}

const BUSY = 'The finder is not answering right now. Try again in a few minutes.'

/* The app gives a pass for 15 minutes; a new one is fetched a little before. */
const PASS_LASTS = 12 * 60 * 1000
let held = null

/** The pass of whoever is signed in to the app, or null. */
async function getPass(signal) {
  if (held && Date.now() - held.at < PASS_LASTS) return held.pass
  held = null
  const { reply, body } = await call('/api/finder-pass', { credentials: 'include' }, signal)
  if (!reply.ok || !body) throw new FinderError(BUSY, reply.status)
  if (body.pass) held = { pass: body.pass, at: Date.now() }
  return body.pass
}

const signed = (pass) => ({ Authorization: `Bearer ${pass}` })

/** "open" when a search will be answered, "out" when nobody is signed in, else
    what the account is on instead (see Unlock.jsx). Always asked afresh, so a
    plan bought in another tab counts at once. */
export async function getStanding() {
  held = null
  const pass = await getPass()
  if (!pass) return 'out'
  const { reply, body } = await call('/v1/journals/access', { headers: signed(pass) })
  if (!reply.ok || !body) throw new FinderError(BUSY, reply.status)
  return body.standing
}

export async function findVenues(request, signal) {
  const pass = await getPass(signal)
  if (!pass) throw new FinderError('Sign in to use the journal finder.', 401)
  const { reply, body } = await call(
    '/v1/journals/match',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...signed(pass) },
      body: JSON.stringify(request),
    },
    signal,
  )
  if (reply.ok && body) return body

  const said = typeof body?.detail === 'string' ? body.detail : ''
  if (reply.status === 422 && !said) {
    throw new FinderError('That text could not be read. Paste only the title and abstract and try again.', 422)
  }
  throw new FinderError(said || BUSY, reply.status)
}
