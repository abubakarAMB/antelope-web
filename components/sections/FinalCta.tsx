import Image from "next/image";
import { Anchor } from "../Anchor";
import { Icon } from "../Icon";

export function FinalCta() {
  return (
    <section className="final" id="download" data-nav="light">
      <Anchor kind="box" className="pre-final-a" scale={0} open={0.6} items={0} spin={0.6} />
      <div className="wrap">
        <div className="box">
          <div className="copy">
            <h2>Ready to make life easier?</h2>
            <p>Download Antelope today and start your first order. Life becomes easier when Antelope handles the essentials.</p>
            <div className="ctas">
              <div className="row">
                <a className="store" href="#download" aria-label="Download on the App Store (coming soon)"><Icon name="apple" /><span><small>Download on the</small><b>App Store</b></span></a>
                <a className="store" href="#download" aria-label="Get it on Google Play (coming soon)"><Icon name="play" /><span><small>Get it on</small><b>Google Play</b></span></a>
              </div>
              <a className="btn orange" href="#areas">Start your first order <Icon name="arrow" /></a>
            </div>
          </div>
          <div className="slot final-slot">
            <Anchor kind="box" className="final-a" scale={1} open={0} items={0} spin={0} sealed />
            <Image className="fallback" src="/brand/mark-orange.png" alt="" width={400} height={510} />
          </div>
        </div>
      </div>
    </section>
  );
}
