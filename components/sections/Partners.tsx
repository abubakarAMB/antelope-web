import Image from "next/image";
import { Icon } from "../Icon";

const vendor = ["More customers", "Increased sales", "No delivery stress", "Structured order system"];
const rider = ["Steady orders", "Bonuses for top riders", "Training and uniform", "Priority scheduling"];

export function Partners() {
  return (
    <section className="join" id="partners" data-nav="light">
      <div className="wrap grid">
        <article className="jc v tilt reveal">
          <Image className="bg" src="/brand/mark-navy.png" alt="" width={400} height={510} />
          <p className="eyebrow">For vendors</p>
          <h3>Grow your business with Antelope.</h3>
          <p>Antelope connects your store to customers who value quality, convenience and reliability. We handle delivery, so you can focus on what you do best: selling.</p>
          <ul>{vendor.map((v) => <li key={v}><Icon name="check" w={2.4} />{v}</li>)}</ul>
          <a className="btn navy" href="#download">Join Antelope today <Icon name="arrow" /></a>
        </article>
        <article className="jc r tilt reveal">
          <Image className="bg" src="/brand/mark-white.png" alt="" width={400} height={510} />
          <p className="eyebrow">For riders</p>
          <h3>Ride with Antelope.</h3>
          <p>Become part of a professional delivery network that values reliability, respect and performance. Not just riders: you are the face of Antelope.</p>
          <ul>{rider.map((v) => <li key={v}><Icon name="check" w={2.4} />{v}</li>)}</ul>
          <a className="btn orange" href="#download">Apply now <Icon name="arrow" /></a>
        </article>
      </div>
    </section>
  );
}
