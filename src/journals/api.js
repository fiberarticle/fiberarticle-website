/**
 * The finder's own service. It is the only thing this page talks to, and the
 * only thing it sends is the text in the box: a file someone picks is read in
 * the browser (see readFile.js) and never leaves the device.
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

export async function findVenues(request, signal) {
  // Give up on a dead connection instead of spinning for ever.
  const patience = new AbortController()
  const timer = setTimeout(() => patience.abort(), 25000)
  const stop = () => patience.abort()
  signal?.addEventListener('abort', stop)

  let reply
  try {
    reply = await fetch(`${API}/v1/journals/match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: patience.signal,
      credentials: 'omit',
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new FinderError(OFFLINE)
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', stop)
  }

  const body = await reply.json().catch(() => null)
  if (reply.ok && body) return body

  const said = typeof body?.detail === 'string' ? body.detail : ''
  if (reply.status === 422 && !said) {
    throw new FinderError('That text could not be read. Paste only the title and abstract and try again.', 422)
  }
  throw new FinderError(said || 'The finder is not answering right now. Try again in a few minutes.', reply.status)
}
