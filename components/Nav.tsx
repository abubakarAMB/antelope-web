"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#categories", label: "Categories" },
  { href: "#areas", label: "Areas we serve" },
  { href: "#partners", label: "For vendors" },
  { href: "#partners", label: "Ride with us" },
];

export function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [scrolled, setScrolled] = useState(false);

  // Match the bar to the ground under it: each section carries data-nav.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const probe = (ref.current?.offsetHeight ?? 80) / 2;
      setScrolled(window.scrollY > 40);
      const el = document.elementsFromPoint(window.innerWidth / 2, probe).find((n) => n instanceof HTMLElement && n.dataset.nav) as HTMLElement | undefined;
      if (el?.dataset.nav === "light" || el?.dataset.nav === "dark") setTheme(el.dataset.nav);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const cls = ["nav", scrolled && "scrolled", (theme === "light" || open) && "light", open && "open"].filter(Boolean).join(" ");

  return (
    <header className={cls} ref={ref}>
      <div className="wrap">
        <a className="logo" href="#top" aria-label="Antelope home">
          <Image className="on-dark" src="/brand/logo-white.png" alt="Antelope" width={1526} height={606} priority />
          <Image className="on-light" src="/brand/logo-navy.png" alt="" width={1526} height={606} />
        </a>
        <nav aria-label="Main">
          <ul id="menu">
            {links.map((l) => (
              <li key={l.label}><a href={l.href} onClick={() => setOpen(false)}>{l.label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="r">
          <a className="t" href="#footer">Help</a>
          <a className="btn orange sm" href="#download">Get the app</a>
          <button className="burger" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? "x" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}
