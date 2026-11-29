import { Capabilities } from '../sections/landing/Capabilities'
import { Features } from '../sections/landing/Features'
import { FinalCta } from '../sections/landing/FinalCta'
import { Hero } from '../sections/landing/Hero'
import { HowItWorks } from '../sections/landing/HowItWorks'
import { LandingFooter } from '../sections/landing/LandingFooter'
import { LandingNav } from '../sections/landing/LandingNav'
import { Preview } from '../sections/landing/Preview'
import { Security } from '../sections/landing/Security'
import { Workflow } from '../sections/landing/Workflow'

export function Home() {
  return (
    <>
      <LandingNav />
      <main id="main">
        <Hero />
        <Capabilities />
        <HowItWorks />
        <Workflow />
        <Features />
        <Preview />
        <Security />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  )
}
