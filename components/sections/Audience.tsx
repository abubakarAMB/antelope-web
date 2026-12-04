import type { CSSProperties } from "react";
import { audiences } from "@/lib/content";
import { Icon } from "../Icon";

export function Audience() {
  return (
    <section className="aud" data-nav="light">
      <div className="pin">
        <div className="wrap aud-head">
          <p className="eyebrow">For everyone</p>
          <h2 className="h2">Built for your lifestyle.</h2>
        </div>
        <div className="rail">
          {audiences.map((a) => (
            <article
              key={a.tag}
              className={"bordered" in a ? "au light" : "au"}
              style={{ "--bg": a.bg, "--tag": a.tagColor, "--ink": a.ink, "--art": a.art } as CSSProperties}
            >
              <span className="tag">{a.tag}</span>
              <h3>{a.title}</h3>
              <Icon name={a.icon} className="art" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
