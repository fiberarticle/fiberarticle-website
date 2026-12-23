import { Link } from 'react-router-dom'
import { Button } from '@radix-ui/themes'

import DemoWindow from './DemoWindow.jsx'

const APP_URL = 'https://app.fiberarticle.com'

/* The double chevron every Sign up button on the site carries. */
function Chevrons() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 4.5 L13.4 12 L3 19.5 L3 14.6 L6.6 12 L3 9.4 Z" />
      <path d="M11.6 4.5 L22 12 L11.6 19.5 L11.6 14.6 L15.2 12 L11.6 9.4 Z" />
    </svg>
  )
}

export default function HomeHero() {
  return (
    <section id="hero" className="home-section home-hero">
      <div className="container home-hero-copy">
        <h1 className="home-hero-title">Agentic AI Research Platform</h1>
        <p className="home-hero-lede">
          AI Agents who researches, performs literature reviews, and writes
          publication-ready manuscripts.
        </p>
        <div className="home-hero-actions">
          {/* The same green Radix "classic" button as Get Started at the
              bottom of the page. */}
          <Button asChild variant="classic" color="green" size="3" radius="large">
            <a href={APP_URL}>
              Get Started
              <Chevrons />
            </a>
          </Button>
          <Button asChild variant="classic" color="sky" size="3" radius="large" className="home-hero-pricing">
            <Link to="/pricing/">See pricing</Link>
          </Button>
        </div>
      </div>

      <div className="container home-hero-showcase">
        <DemoWindow />
      </div>
    </section>
  )
}
