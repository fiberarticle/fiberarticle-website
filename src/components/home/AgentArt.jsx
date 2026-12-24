/* The pictures on the six agent cards. Everything shown is real: the official
   logos of the indexes and AI providers, first pages of open-access papers, an
   article Fiberarticle wrote, and screens rendered from the app itself. Sizes
   are in cqw (hundredths of the board's width), so a picture keeps its layout
   at every card size.

   The papers are all CC BY 4.0 on arXiv: 2310.11511, 2311.09476, 2406.10251,
   2411.14199, 2404.16130 and 2602.21600. */

const BASE = '/agent-cards'
const logo = (name) => `${BASE}/logos/${name}`

/* Never lazy: these load with the page, behind the top of it, so every card is
   already drawn when a visitor scrolls down to it. */
function Img({ src, alt = '', ...rest }) {
  return <img src={src} alt={alt} fetchpriority="low" decoding="async" draggable="false" {...rest} />
}

/* x and y are the logo's centre; w is its width. */
const place = ({ x, y, w, r = 0 }) => ({
  left: `${x}cqw`,
  top: `${y}cqw`,
  '--w': `${w}cqw`,
  '--r': `${r}deg`,
})

const INDEXES = [
  { file: 'arxiv.svg', name: 'arXiv', x: 26, y: 15.5, w: 37, r: -7 },
  { file: 'crossref.svg', name: 'Crossref', x: 72, y: 20, w: 44, r: 6 },
  { file: 'openalex.webp', name: 'OpenAlex', x: 29.5, y: 36, w: 43, r: 5 },
  { file: 'semantic-scholar.svg', name: 'Semantic Scholar', x: 61, y: 53.5, w: 66, r: -5 },
]

export function ResearcherArt() {
  return (
    <div className="agent-stage" role="img" aria-label="The four indexes searched: arXiv, Crossref, OpenAlex and Semantic Scholar">
      {INDEXES.map(({ file, name, ...at }) => (
        <Img key={name} className="agent-mark" src={logo(file)} style={place(at)} />
      ))}
    </div>
  )
}

export function WriterArt() {
  return (
    <div className="agent-stage" role="img" aria-label="An article written by Fiberarticle, with one of its citations opened">
      <Img className="agent-page agent-page-back" src={`${BASE}/article-page-5.webp`} />
      <Img className="agent-page agent-page-front" src={`${BASE}/article-page-1.webp`} />
      <div className="agent-cite">
        <span className="agent-cite-n">[10]</span>
        <p className="agent-cite-title">
          Revolutionizing healthcare: the role of artificial intelligence in clinical practice
        </p>
        <p className="agent-cite-meta">Alowais et al., 2023. BMC Medical Education</p>
      </div>
    </div>
  )
}

const PAPERS = [
  { file: 'ares', x: 5, y: 43, r: -9 },
  { file: 'self-rag', x: 27, y: 37, r: 5 },
  { file: 'quantization', x: 50, y: 43, r: -3 },
  { file: 'openscholar', x: 73, y: 37, r: 7 },
  { file: 'graphrag', x: 96, y: 43, r: -6 },
]

function PaperRow() {
  return PAPERS.map(({ file, x, y, r }) => (
    <Img
      key={file}
      className="agent-paper"
      src={`${BASE}/papers/paper-${file}.webp`}
      style={{ left: `${x}cqw`, top: `${y}cqw`, '--r': `${r}deg` }}
    />
  ))
}

export function ReviewerArt() {
  return (
    <div className="agent-stage" role="img" aria-label="Real research papers on a desk, read through a magnifying glass">
      <PaperRow />
      {/* The lens holds the same row again, enlarged. Both move on the same
          keyframes, so the glass always shows what lies under it. */}
      <div className="agent-lens">
        <div className="agent-lens-glass">
          <div className="agent-lens-world">
            <PaperRow />
          </div>
        </div>
        <span className="agent-lens-handle" />
      </div>
    </div>
  )
}

export function AgentArt() {
  return (
    <div className="agent-stage" role="img" aria-label="A question to the Agent, and the chart it made from six published studies">
      <Img className="agent-question" src={`${BASE}/agent-question.webp`} />
      <Img className="agent-chart" src={`${BASE}/agent-chart.webp`} />
    </div>
  )
}

/* Values the app extracted from the paper, and the page each one is on. */
const FINDINGS = [
  ['Results', '3.23x lower P99 latency on GIST', 'page 6'],
  ['Dataset', 'SIFT-1M, 1,000,000 vectors', 'page 5'],
  ['Hardware', 'Xeon Gold 6444Y, Apple M4 Pro', 'page 6'],
]

export function FullTextArt() {
  return (
    <div className="agent-stage" role="img" aria-label="A page of a research paper with one finding marked, beside the values extracted from it">
      <Img className="agent-page agent-fulltext" src={`${BASE}/fulltext-page.webp`} />
      <div className="agent-findings">
        {FINDINGS.map(([field, value, page]) => (
          <div key={field} className="agent-finding">
            <p className="agent-finding-head">
              <span>{field}</span>
              <span className="agent-finding-page">{page}</span>
            </p>
            <p className="agent-finding-value">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* Models and providers the app can use: its own list, and what OpenRouter or a
   custom OpenAI-compatible endpoint opens. x, y is the centre, w the width. */
const PROVIDERS = [
  { file: 'openai.svg', name: 'OpenAI GPT', x: 12, y: 14, w: 14, r: -8 },
  { file: 'claude.svg', name: 'Claude', x: 33, y: 9.5, w: 12.5, r: 6 },
  { file: 'meta.svg', name: 'Meta Llama', x: 51, y: 15, w: 9, r: -7 },
  { file: 'grok.svg', name: 'Grok', x: 67, y: 9.5, w: 12.5, r: -4 },
  { file: 'mistral.svg', name: 'Mistral', x: 88, y: 14, w: 10.5, r: 10 },
  { file: 'kimi.svg', name: 'Kimi', x: 20.5, y: 25, w: 6, r: 9 },
  { file: 'vllm.svg', name: 'vLLM', x: 80.5, y: 25, w: 6.5, r: -9 },
  { file: 'deepseek.svg', name: 'DeepSeek', x: 10, y: 36, w: 13, r: 7 },
  { file: 'gemini.svg', name: 'Gemini', x: 90, y: 36, w: 13.5, r: 8 },
  { file: 'groq.svg', name: 'Groq', x: 20.5, y: 46, w: 6.5, r: -8 },
  { file: 'lmstudio.svg', name: 'LM Studio', x: 80, y: 46, w: 6.5, r: 7 },
  { file: 'qwen.svg', name: 'Qwen', x: 11, y: 56, w: 11, r: -10 },
  { file: 'openrouter.svg', name: 'OpenRouter', x: 33, y: 60, w: 8.5, r: 8 },
  { file: 'azure.svg', name: 'Azure', x: 56, y: 59.5, w: 8.5, r: -6 },
  { file: 'ollama.svg', name: 'Ollama', x: 89, y: 55.5, w: 11.5, r: -7 },
]

export function ModelArt() {
  const names = PROVIDERS.map((p) => p.name).join(', ')
  return (
    <div className="agent-stage" role="img" aria-label={`The AI model settings with a saved key, among ${names}`}>
      <Img className="agent-key" src={`${BASE}/model-key.webp`} />
      {PROVIDERS.map(({ file, name, ...at }) => (
        <Img key={name} className="agent-mark" src={logo(file)} style={place(at)} />
      ))}
    </div>
  )
}
