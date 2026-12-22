import { MAX_TEXT } from './api.js'

/**
 * Reads the title and abstract out of a paper, on the visitor's own device.
 * Both readers are heavy, so each is fetched only when a file needs it.
 */

export const ACCEPT = '.pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain'
const MAX_BYTES = 40 * 1024 * 1024
const PAGES = 3

export class FileError extends Error {}

export async function readPaper(file) {
  if (file.size > MAX_BYTES) throw new FileError('That file is over 40 MB. Paste the abstract instead.')

  const name = file.name.toLowerCase()
  let lines
  if (name.endsWith('.pdf') || file.type === 'application/pdf') lines = await readPdf(file)
  else if (name.endsWith('.docx')) lines = await readDocx(file)
  else if (name.endsWith('.txt') || file.type === 'text/plain') lines = readText(await file.text())
  else if (name.endsWith('.doc')) {
    throw new FileError('Old Word files (.doc) cannot be read here. Save it as .docx or PDF, or paste the abstract.')
  } else throw new FileError('Pick a PDF, a Word file (.docx) or a text file.')

  const paper = pickOut(lines)
  if (paper.text.split(/\s+/).length < 12) {
    throw new FileError('No readable text in that file. It may be a scan. Paste the abstract instead.')
  }
  return paper
}

/* Every reader answers with lines of { text, size }: size is how large the
   type is, which is how a title is told apart from everything else. */

async function readPdf(file) {
  // The legacy build also runs on browsers a few years old.
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default

  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false })
  let pdf
  try {
    pdf = await task.promise
  } catch (error) {
    if (error?.name === 'PasswordException') {
      throw new FileError('That PDF is locked with a password. Paste the abstract instead.')
    }
    throw new FileError('That PDF could not be opened. Paste the abstract instead.')
  }

  try {
    const lines = []
    for (let number = 1; number <= Math.min(PAGES, pdf.numPages); number += 1) {
      const page = await pdf.getPage(number)
      const { items } = await page.getTextContent()
      let line = { text: '', size: 0, page: number }
      for (const item of items) {
        if (typeof item.str !== 'string') continue
        line.text += item.str
        if (item.str.trim()) line.size = Math.max(line.size, Math.hypot(item.transform[2], item.transform[3]))
        if (item.hasEOL) {
          lines.push(line)
          line = { text: '', size: 0, page: number }
        }
      }
      lines.push(line)
    }
    return lines
  } finally {
    task.destroy()
  }
}

async function readDocx(file) {
  const { unzipSync, strFromU8 } = await import('fflate')
  let xml
  try {
    const parts = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      // Only the text itself is unpacked, and never an absurd amount of it.
      filter: (part) => part.name === 'word/document.xml' && part.originalSize < 60 * 1024 * 1024,
    })
    xml = strFromU8(parts['word/document.xml'])
  } catch {
    throw new FileError('That Word file could not be opened. Paste the abstract instead.')
  }

  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  return Array.from(doc.getElementsByTagNameNS(W, 'p'))
    .slice(0, 400)
    .map((paragraph) => {
      const style = paragraph.getElementsByTagNameNS(W, 'pStyle')[0]?.getAttributeNS(W, 'val') || ''
      const sizes = Array.from(paragraph.getElementsByTagNameNS(W, 'sz'), (s) => Number(s.getAttributeNS(W, 'val')) / 2)
      return {
        text: Array.from(paragraph.getElementsByTagNameNS(W, 't'), (t) => t.textContent).join(''),
        size: /^title$/i.test(style) ? 99 : Math.max(0, ...sizes.filter(Number.isFinite)),
        page: 1,
      }
    })
}

function readText(text) {
  return text.split(/\r?\n/).slice(0, 400).map((line) => ({ text: line, size: 0, page: 1 }))
}

/* ---- Finding the title and abstract ---- */

const tidy = (text) => text.replace(/\s+/g, ' ').trim()
const ABSTRACT = /^\W*(?:abstract|a\s?b\s?s\s?t\s?r\s?a\s?c\s?t|summary)\b[\s.:\u2013\u2014-]*/i
const AFTER = /^\W*(?:(?:\d+|[ivx]+)[.)]?\s*)?(?:introduction|i\s?n\s?t\s?r\s?o\s?d\s?u\s?c\s?t\s?i\s?o\s?n|background and introduction)\b/i
const FURNITURE = /^(?:https?:|www\.|doi\b|vol\b|volume\b|issn\b|page \d|received\b|accepted\b|copyright|\u00a9|\d+$)|journal homepage|contents lists available|@/i

export function pickOut(raw) {
  const lines = raw.map((line) => ({ ...line, text: tidy(line.text) })).filter((line) => line.text)

  let start = lines.findIndex((line) => ABSTRACT.test(line.text))
  const title = findTitle(lines, start)

  if (start < 0) {
    // No heading to go by: take the opening of the paper after its title.
    return { title, text: join(lines.filter((line) => !title.includes(line.text))).slice(0, 3500) }
  }

  const body = [{ ...lines[start], text: lines[start].text.replace(ABSTRACT, '') }]
  for (start += 1; start < lines.length; start += 1) {
    if (AFTER.test(lines[start].text)) break
    body.push(lines[start])
  }
  return { title, text: join(body).slice(0, 3500) }
}

/* The largest type above the abstract on the first page. A plain text file
   has no sizes, so its first real line is taken. */
function findTitle(lines, abstractAt) {
  const above = lines
    .slice(0, abstractAt > 0 ? abstractAt : 30)
    .filter((line) => line.page === 1 && line.text.length > 3 && !FURNITURE.test(line.text))
  if (!above.length) return ''

  const largest = Math.max(...above.map((line) => line.size))
  const first = above.findIndex((line) => line.size >= largest - 0.6 && line.text.length > 8)
  if (first < 0) return ''
  const parts = [above[first].text]
  if (largest > 0 && largest < 99) {
    for (let i = first + 1; i < above.length && parts.length < 5 && above[i].size >= largest - 0.6; i += 1) {
      parts.push(above[i].text)
    }
  }
  const title = tidy(parts.join(' '))
  return title.length > 300 ? '' : title
}

/* Lines back into running text, closing words split across two lines. */
function join(lines) {
  return tidy(lines.map((line) => line.text).join('\n').replace(/([a-z])[-\u00ad]\n(?=[a-z])/g, '$1')).slice(0, MAX_TEXT)
}
