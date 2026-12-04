import { AreaChecker } from "@/components/AreaChecker";
import { Experience } from "@/components/Experience";
import { Nav } from "@/components/Nav";
import { Audience } from "@/components/sections/Audience";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Meet } from "@/components/sections/Meet";
import { Partners } from "@/components/sections/Partners";
import { Problem } from "@/components/sections/Problem";
import { Trust } from "@/components/sections/Trust";
import { Why } from "@/components/sections/Why";

export default function Home() {
  return (
    <>
      <Experience />
      <a className="skip" href="#main">Skip to content</a>
      <div className="ann">
        Launching soon in Kano. <a href="#download">Join the waitlist</a> for early access and free delivery on your first order.
      </div>
      <Nav />
      <main id="main">
        <Hero />
        <Problem />
        <Meet />
        <HowItWorks />
        <Why />
        <Audience />
        <Trust />
        <section className="areas" id="areas" data-nav="light">
          <div className="wrap"><AreaChecker /></div>
        </section>
        <Partners />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
