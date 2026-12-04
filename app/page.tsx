import { AreaChecker } from "@/components/AreaChecker";
import { Experience } from "@/components/Experience";
import { Nav } from "@/components/Nav";
import { Audience } from "@/components/sections/Audience";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Partners } from "@/components/sections/Partners";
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
        {/* Hidden for now (client is reconsidering them): <Hero />, <Problem />, <Meet />.
            Re-add them above <HowItWorks /> and drop its `first` prop to restore. */}
        <HowItWorks first />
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
