import { CtaSection } from "./cta"
import { FaqSection } from "./faq"
import { LandingFooter } from "./footer"
import { HeroSection } from "./hero"
import { KamarPilihanSection } from "./kamar-pilihan"
import { KeunggulanSection } from "./keunggulan"

// Komposisi 6 section landing page (issue 05) sesuai PRD §8.3.
export function LandingPage() {
  return (
    <>
      <HeroSection />
      <KeunggulanSection />
      <KamarPilihanSection />
      <FaqSection />
      <CtaSection />
      <LandingFooter />
    </>
  )
}
