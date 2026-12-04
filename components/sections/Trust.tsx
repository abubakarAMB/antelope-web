import { deliveryCode, trustList } from "@/lib/content";
import { Icon } from "../Icon";

export function Trust() {
  return (
    <section className="tr dark" data-nav="dark">
      <div className="wrap grid">
        <div className="copy">
          <h2 className="h2 reveal">A delivery service you can rely on.</h2>
          <p className="lead reveal">We understand that trust matters. That&apos;s why Antelope is built with:</p>
          <ul className="tl">
            {trustList.map((t) => (
              <li key={t.title} className="reveal"><Icon name={t.icon} /><div><b>{t.title}</b><span>{t.text}</span></div></li>
            ))}
          </ul>
          <p className="control reveal">So you always feel in control.</p>
        </div>
        <div className="rider-wrap">
          <div className="rider tilt">
            <div className="top">
              <div className="av">MI<Icon name="badge" /></div>
              <div>
                <b className="nm">Musa Ibrahim</b>
                <div className="meta">Verified rider · <Icon name="star" className="star" /> 4.9 · 1,240 trips</div>
              </div>
            </div>
            <ul className="chk">
              <li><Icon name="check" w={2.4} />ID and background checked</li>
              <li><Icon name="check" w={2.4} />Trained to the Antelope service standard</li>
              <li><Icon name="check" w={2.4} />Checks your items and seal before leaving the store</li>
            </ul>
            <div className="code">
              <div><b>Your delivery code</b><span>Only you can receive your order</span></div>
              <div className="d">{deliveryCode.map((d, i) => <b key={i}>{d}</b>)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
