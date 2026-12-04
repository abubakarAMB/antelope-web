import type { CSSProperties } from "react";
import { benefits } from "@/lib/content";
import { Icon } from "../Icon";

export function Why() {
  return (
    <section className="why" id="why" data-nav="light">
      <div className="wrap">
        <h2 className="h2 reveal">Why choose Antelope?</h2>
        <div className="ben">
          {benefits.map((b) => (
            <article key={b.title} className={"highlight" in b ? "bc hl reveal" : "bc reveal"}>
              <span className="bi" style={{ "--bg": b.bg, "--fg": b.fg } as CSSProperties}><Icon name={b.icon} /></span>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
