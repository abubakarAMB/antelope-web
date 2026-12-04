import type { CSSProperties } from "react";
import { categories } from "@/lib/content";
import { Anchor } from "../Anchor";
import { Icon } from "../Icon";

export function Meet() {
  return (
    <section className="meet" id="categories" data-nav="light">
      <div className="wrap grid">
        <div className="copy">
          <p className="eyebrow">Meet Antelope</p>
          <h2 className="h2">A modern convenience platform for everyday life.</h2>
          <p className="lead">From groceries and pharmacy items to meals and household essentials, Antelope connects you to trusted vendors and delivers everything you need, quickly, safely and without stress.</p>
          <a className="btn navy" href="#download">Start your first order <Icon name="arrow" /></a>
        </div>
        <div className="meet-right">
          <div className="meet-slot"><Anchor kind="box" className="meet-a" scale={1} open={1} items={2} spin={0.15} /></div>
          <ul className="cats">
          {categories.map((c) => (
            <li key={c.name} className={"inverse" in c ? "cat inv" : "cat"} style={{ "--bg": c.bg, "--fg": c.fg } as CSSProperties}>
              <Icon name={c.icon} />
              <b>{c.name}</b>
              <span>{c.text}</span>
            </li>
          ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
