import { deliveryCode, steps } from "@/lib/content";
import { Anchor } from "../Anchor";
import { Icon } from "../Icon";

/** The peak: a pinned 3D city where scrolling drives the order to the door. */
export function HowItWorks({ first = false }: { first?: boolean }) {
  const Heading = first ? "h1" : "h2";
  return (
    <section className={first ? "how dark first" : "how dark"} id="how" data-nav="dark">
      <div className="pin">
        <Anchor kind="box" className="how-a" scale={0} open={0} items={0} spin={0} />
        <div className="wrap how-ui">
          <div className="how-head">
            <Heading className="h2">How Antelope works</Heading>
            <p className="lead">Four simple steps from your phone to your door.</p>
          </div>
          <ol className="steps">
            {steps.map((s, i) => (
              <li className={i === 0 ? "st on" : "st"} data-step={i} key={s.name}>
                <span className="n">{i + 1}</span>
                <div><b>{s.name}</b><span>{s.text}</span></div>
              </li>
            ))}
          </ol>
          <div className="meter" aria-hidden="true"><i /></div>
          <div className="phone" aria-hidden="true">
            {steps.map((s, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s.screen} src={s.screen} alt="" width={585} height={1266} className={i === 0 ? "on" : undefined} loading={i ? "lazy" : undefined} />
            ))}
          </div>
          <div className="eta" aria-hidden="true"><small>Example order</small><b><span id="mins">0</span> min</b></div>
          <div className="arrived" aria-hidden="true">
            <span className="i"><Icon name="check" w={2.6} /></span>
            <div><small>Delivered to Nassarawa GRA</small><b>in 41 minutes</b></div>
            <div className="d">{deliveryCode.map((d, i) => <b key={i}>{d}</b>)}</div>
          </div>
        </div>
        <div className="labels" aria-hidden="true">
          <span className="lbl store-l">Verified store</span>
          <span className="lbl home-l">Your door</span>
        </div>
      </div>
    </section>
  );
}
