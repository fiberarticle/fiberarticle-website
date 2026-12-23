import { classify } from '../routes.js'
import { POSTS, POSTS_BY_SLUG, postPath } from '../blog/registry.js'
import { TOPICS_BY_ID } from '../blog/topics.js'
import { postText, stripInline, wordCount } from '../blog/text.js'
import { LEGAL_META_BY_SLUG, legalPath } from '../legal/meta.js'
import { FAQ } from '../journals/faq.js'

/**
 * The <head> of every page, described as plain data. The same description is
 * printed into the static HTML at build time (headToHtml) and applied to the
 * live document when a visitor moves between pages (useHead), so what a
 * crawler reads and what a browser shows can never drift apart.
 */

export const ORIGIN = 'https://fiberarticle.com'
const LOGO = `${ORIGIN}/fiberarticle-logos/fiberarticle-logo-512x512-light-background.png`
const BLOG_NAME = 'The Fiberarticle Blog'

const ORGANIZATION = {
  '@type': 'Organization',
  name: 'Fiberarticle',
  url: ORIGIN,
  logo: { '@type': 'ImageObject', url: LOGO, width: 512, height: 512 },
}

export function absolute(path) {
  return path === '/' ? ORIGIN : `${ORIGIN}${path}`
}

export function ogImageFor(slug) {
  return `${ORIGIN}/blog/og/${slug}.jpg`
}

/** 2026-09-23 -> 2026-09-23T09:00:00+05:30, the moment a post goes up. */
function isoDate(day) {
  return `${day}T09:00:00+05:30`
}

function breadcrumbs(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absolute(path),
    })),
  }
}

function homeHead() {
  return {
    title: 'Fiberarticle',
    description:
      'An Agentic AI that researches, performs literature reviews, and writes publication-ready manuscripts.',
    canonical: ORIGIN,
    og: {
      title: 'Fiberarticle',
      description:
        'An Agentic AI that researches, performs literature reviews, and writes publication-ready manuscripts.',
      type: 'website',
      url: ORIGIN,
    },
  }
}

function pricingHead() {
  const url = absolute('/pricing/')
  return {
    title: 'Pricing | Fiberarticle',
    description:
      'Fiberarticle plans: ₹999 a month, ₹4,799 a year, or ₹19,999 once for lifetime access. Research, review the literature and write articles yourself, or have us do it for you.',
    canonical: url,
    og: {
      title: 'Pricing | Fiberarticle',
      description:
        '₹999 a month, ₹4,799 a year, or ₹19,999 once, forever. Write to us if you want us to do the work for you.',
      type: 'website',
      url,
    },
  }
}

function journalsHead() {
  const url = absolute('/journals-finder/')
  const title = 'Journal Finder: Scopus and Q1 to Q4 Journals | Fiberarticle'
  const description =
    'Paste your abstract or add your paper and get matching journals and conferences, with quartile, Scopus status, author fee and waiting time. Part of the yearly plan.'

  return {
    title,
    description,
    canonical: url,
    og: {
      title: 'Journal and Conference Finder',
      description,
      type: 'website',
      url,
      image: `${ORIGIN}/journals/og.jpg`,
      imageAlt: 'The Fiberarticle journal finder: a glass search box with cards for quartile, Scopus status and author fee floating around it',
    },
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Fiberarticle Journal Finder',
        url,
        description,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        inLanguage: 'en-IN',
        isAccessibleForFree: false,
        offers: { '@type': 'Offer', price: '4799', priceCurrency: 'INR', description: 'Yearly plan' },
        publisher: ORGANIZATION,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
      breadcrumbs([
        ['Home', '/'],
        ['Journal Finder', '/journals-finder/'],
      ]),
    ],
  }
}

function blogIndexHead() {
  const url = absolute('/blogs/')
  const title = 'Research, Literature Reviews and Plagiarism, Explained Simply | Fiberarticle Blog'
  const description =
    'Plain-language blogs on academic research: choosing a topic, finding a research gap, writing a literature review, avoiding plagiarism, citing well and getting published.'

  return {
    title,
    description,
    canonical: url,
    og: {
      title: 'The Fiberarticle Blog',
      description,
      type: 'website',
      url,
      image: `${ORIGIN}/blog/og/blogs.jpg`,
      imageAlt: 'A hand-drawn paper character reading at a desk while pages float over from a pile of books',
    },
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': `${url}#blog`,
        name: BLOG_NAME,
        description,
        url,
        inLanguage: 'en-IN',
        publisher: ORGANIZATION,
        blogPost: POSTS.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.description,
          url: absolute(postPath(post.slug)),
          datePublished: isoDate(post.date),
          dateModified: isoDate(post.updated || post.date),
          image: ogImageFor(post.slug),
          author: ORGANIZATION,
        })),
      },
      breadcrumbs([
        ['Home', '/'],
        ['Blog', '/blogs/'],
      ]),
    ],
  }
}

/** `content` is optional: with it the head also carries the FAQ and word count. */
export function postHead(slug, content) {
  const post = POSTS_BY_SLUG[slug]
  const url = absolute(postPath(slug))
  const image = ogImageFor(slug)
  const topic = TOPICS_BY_ID[post.topic]

  const article = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    headline: post.title,
    description: post.description,
    image: [image],
    datePublished: isoDate(post.date),
    dateModified: isoDate(post.updated || post.date),
    author: ORGANIZATION,
    publisher: ORGANIZATION,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    isPartOf: { '@type': 'Blog', '@id': `${absolute('/blogs/')}#blog`, name: BLOG_NAME },
    articleSection: topic.label,
    keywords: (post.keywords || []).join(', '),
    inLanguage: 'en-IN',
  }

  const jsonLd = [article]

  if (content) {
    article.wordCount = wordCount(postText(post, content))

    if (content.faq?.length) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: content.faq.map((item) => ({
          '@type': 'Question',
          name: stripInline(item.q),
          acceptedAnswer: { '@type': 'Answer', text: stripInline(item.a) },
        })),
      })
    }
  }

  jsonLd.push(
    breadcrumbs([
      ['Home', '/'],
      ['Blog', '/blogs/'],
      [post.title, postPath(slug)],
    ]),
  )

  return {
    title: `${post.title} | Fiberarticle`,
    description: post.description,
    canonical: url,
    og: {
      title: post.title,
      description: post.description,
      type: 'article',
      url,
      image,
      imageAlt: post.imageAlt || post.title,
      'article:published_time': isoDate(post.date),
      'article:modified_time': isoDate(post.updated || post.date),
      'article:section': topic.label,
    },
    jsonLd,
  }
}

function legalHead(slug) {
  const page = LEGAL_META_BY_SLUG[slug]
  const url = absolute(legalPath(slug))
  return {
    title: `${page.title} | Fiberarticle`,
    description: page.description,
    canonical: url,
    og: {
      title: `${page.title} | Fiberarticle`,
      description: page.description,
      type: 'website',
      url,
    },
    jsonLd: [
      breadcrumbs([
        ['Home', '/'],
        [page.title, legalPath(slug)],
      ]),
    ],
  }
}

function missingHead() {
  return {
    title: 'Page not found | Fiberarticle',
    description: 'This page does not exist. Every blog and the rest of Fiberarticle are still here.',
    robots: 'noindex',
  }
}

export function headFor(pathname, content) {
  const route = classify(pathname)
  if (route.kind === 'home') return homeHead()
  if (route.kind === 'pricing') return pricingHead()
  if (route.kind === 'journals') return journalsHead()
  if (route.kind === 'blogs') return blogIndexHead()
  if (route.kind === 'post') return postHead(route.slug, content)
  if (route.kind === 'legal') return legalHead(route.slug)
  return missingHead()
}

/* ------------------------------------------------------------------ html */

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** JSON that cannot close the <script> it sits in. */
export function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

/** Every tag a head description turns into, as [tag, attributes, body]. */
export function headTags(head) {
  const tags = []
  const meta = (key, name, content) => {
    if (content !== undefined && content !== null && content !== '') {
      tags.push(['meta', { [key]: name, content: String(content) }])
    }
  }

  meta('name', 'description', head.description)
  if (head.robots) meta('name', 'robots', head.robots)
  if (head.canonical) tags.push(['link', { rel: 'canonical', href: head.canonical }])

  const og = head.og || {}
  meta('property', 'og:site_name', 'Fiberarticle')
  meta('property', 'og:locale', 'en_IN')
  for (const [key, value] of Object.entries(og)) {
    if (key === 'imageAlt') continue
    const property = key.startsWith('article:') ? key : `og:${key}`
    meta('property', property, value)
  }
  if (og.image) {
    meta('property', 'og:image:width', 1200)
    meta('property', 'og:image:height', 630)
    meta('property', 'og:image:alt', og.imageAlt)
  }

  meta('name', 'twitter:card', og.image ? 'summary_large_image' : 'summary')
  meta('name', 'twitter:title', og.title || head.title)
  meta('name', 'twitter:description', og.description || head.description)
  if (og.image) {
    meta('name', 'twitter:image', og.image)
    meta('name', 'twitter:image:alt', og.imageAlt)
  }

  for (const block of head.jsonLd || []) {
    tags.push(['script', { type: 'application/ld+json' }, safeJson(block)])
  }

  return tags
}

export function headToHtml(head) {
  const lines = [`<title>${escapeAttr(head.title)}</title>`]

  for (const [tag, attrs, body] of headTags(head)) {
    const attributes = Object.entries(attrs)
      .map(([name, value]) => `${name}="${escapeAttr(value)}"`)
      .join(' ')
    lines.push(
      tag === 'script'
        ? `<script ${attributes} data-rh="">${body}</script>`
        : `<${tag} ${attributes} data-rh="" />`,
    )
  }

  return lines.join('\n    ')
}
