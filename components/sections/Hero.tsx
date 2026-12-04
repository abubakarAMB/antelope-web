import { Fragment } from "react";
import { trustPoints } from "@/lib/content";
import { Anchor } from "../Anchor";
import { Icon } from "../Icon";

const headline = ["The", "smarter", "way", "to", "live", "in"];

export function Hero() {
  return (
    <section className="hero dark" id="top" data-nav="dark">
      <div className="wrap grid">
        <div className="copy">
          <h1 className="split" aria-label="The smarter way to live in Nigeria.">
            {headline.map((w) => (
              <Fragment key={w}><span className="w" aria-hidden="true"><span>{w}</span></span>{" "}</Fragment>
            ))}
            <span className="w" aria-hidden="true"><span><em>Nigeria.</em></span></span>
          </h1>
          <p className="sub rise">
            Antelope connects you to trusted stores and delivers your everyday essentials in under 60 minutes, safely, reliably, and without the stress of shopping.
          </p>
          <div className="ctas rise">
            <a className="btn orange" href="#download">Get started <Icon name="arrow" /></a>
            <a className="btn line" href="#how">How it works</a>
          </div>
          <ul className="trust rise">
            {trustPoints.map((t) => <li key={t.label}><Icon name={t.icon} />{t.label}</li>)}
          </ul>
        </div>
        <div className="slot hero-slot">
          <Anchor kind="phone" className="phone-a" />
          <Anchor kind="box" className="box-a" scale={1} open={0.55} items={1} spin={0.35} />
          <div className="chip c1 rise" data-depth="1.6">
            <span className="i g"><Icon name="check" w={2.4} /></span>
            <span><small>Delivered to Nassarawa GRA</small><b>in 41 minutes</b></span>
          </div>
          <div className="chip c2 rise" data-depth="0.7">
            <span className="i o"><Icon name="badge" /></span>
            <span><small>Every store is</small><b>Verified</b></span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fallback" src="/screens/s09.png" alt="The Antelope app home screen, showing verified stores near you" width={585} height={1266} />
        </div>
      </div>
    </section>
  );
}
