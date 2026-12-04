import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { PHASES } from "./city";
import type { SharedState } from "./stage";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Scroll choreography for every HTML layer. Returns a cleanup. */
export function initScroll(state: SharedState): () => void {
  const reduced = state.reduced;
  const ctx = gsap.context(() => {});
  const cleanups: (() => void)[] = [];

  // ---- smooth scroll ----
  let lenis: Lenis | null = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
    });
  }
  const onAnchorClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href")!;
    const el = id === "#top" ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el as HTMLElement, { offset: id === "#how" ? 0 : -80, duration: 1.4 });
    else el.scrollIntoView();
    history.replaceState(null, "", id);
  };
  document.addEventListener("click", onAnchorClick);
  cleanups.push(() => document.removeEventListener("click", onAnchorClick));

  ctx.add(() => {
    // ---- hero entrance ----
    const words = $$(".hero h1 .w > span");
    if (!reduced && words.length) {
      gsap.timeline({ delay: 0.15 })
        .fromTo(words, { yPercent: 110, y: 0 }, { yPercent: 0, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.07 })
        .to(".hero .rise", { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.1 }, 0.45);
    }

    // Hero scroll-out: copy lifts, pattern drifts, chips separate at their own depths.
    const hero = $(".hero");
    if (hero && !reduced) {
      ScrollTrigger.create({
        trigger: hero,
        start: "top top",
        end: "bottom top",
        onUpdate: (st) => {
          state.hero = st.progress;
          hero.style.setProperty("--py", `${st.progress * -120}px`);
        },
      });
      gsap.to(".hero .copy", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      $$<HTMLElement>(".hero .chip").forEach((chip) => {
        const depth = Number(chip.dataset.depth ?? 1);
        gsap.to(chip, { y: -160 * depth, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
        // Pointer parallax on the inner content, so it stacks with the scroll move.
        const qx = gsap.quickTo(chip, "x", { duration: 0.8, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          qx(((e.clientX / innerWidth) * 2 - 1) * -14 * depth);
        };
        window.addEventListener("pointermove", move, { passive: true });
        cleanups.push(() => window.removeEventListener("pointermove", move));
      });
    }

    // ---- problem: the pains crowd in, then get swept away by the turn ----
    const problem = $(".problem");
    const pains = $$(".pain");
    const endLine = $(".problem .end em");
    if (problem && pains.length) {
      const layout = [
        { x: -46, y: -36, r: -8, z: 60 },
        { x: 18, y: -42, r: 6, z: -80 },
        { x: -8, y: -4, r: -3, z: 120 },
        { x: -52, y: 30, r: 9, z: -40 },
        { x: 22, y: 20, r: -7, z: 30 },
        { x: -12, y: 42, r: 4, z: -120 },
      ];
      const box = problem.querySelector(".pains")!;
      const place = (p: number) => {
        const W = box.clientWidth;
        const H = box.clientHeight;
        const crowd = smooth(0.0, 0.4, p);
        const sweep = smooth(0.5, 0.75, p);
        pains.forEach((el, i) => {
          const L = layout[i % layout.length];
          const jit = reduced ? 0 : Math.sin(p * 40 + i * 1.7) * 6 * crowd * (1 - sweep);
          const enter = 1 - smooth(i * 0.05, 0.22 + i * 0.05, p);
          const dir = i % 2 ? 1 : -1;
          const spread = W < 500 ? 0.62 : 1;
          const x = (L.x / 100) * W * spread + dir * enter * 240 + dir * sweep * (W * 0.9 + i * 40);
          const y = (L.y / 100) * H + jit - sweep * 60;
          const rz = L.r * (1 + crowd * 0.6) + dir * sweep * 35;
          const z = L.z - enter * 400;
          el.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateZ(${rz}deg) rotateX(${(1 - crowd) * 30}deg)`;
          el.style.opacity = String(clamp01((1 - enter) * 1.2) * (1 - sweep));
        });
        if (endLine) {
          const e = smooth(0.52, 0.7, p);
          endLine.style.opacity = String(0.15 + e * 0.85);
          endLine.style.transform = `translateY(${(1 - e) * 8}px)`;
        }
        state.turn = smooth(0.58, 0.95, p);
      };
      if (reduced) {
        // Static grid (see CSS); the box stays out of the way.
        if (endLine) endLine.style.opacity = "1";
        state.turn = 0;
      } else {
        place(0);
        ScrollTrigger.create({ trigger: problem, start: "top top", end: "bottom bottom", onUpdate: (st) => place(st.progress), onRefresh: (st) => place(st.progress) });
      }
    }

    // ---- categories flip up in 3D ----
    if (!reduced && $(".cats")) {
      gsap.from(".cat", {
        rotateX: -70, y: 60, opacity: 0, transformOrigin: "50% 100%", duration: 1.1, ease: "expo.out", stagger: { each: 0.08, grid: [2, 3], from: "start" },
        scrollTrigger: { trigger: ".cats", start: "top 80%" },
        onComplete() { $$(".cat").forEach((c) => { gsap.set(c, { clearProps: "transform,opacity" }); c.classList.add("in"); }); },
      });
    }

    // ---- how it works: steps, phone screens, meter, minutes, arrival ----
    const how = $(".how");
    if (how) {
      const stepEls = $$(".st", how);
      const screens = $$("img", $(".phone", how)!);
      const meter = $(".meter i", how);
      const mins = $("#mins");
      const arrived = $(".arrived", how);
      const eta = $(".eta", how);
      const arrivedDigits = $$(".arrived .d b", how);
      let active = -1;
      const render = (p: number) => {
        state.how = p;
        const step = p < PHASES.browse ? 0 : p < PHASES.order ? 1 : p < PHASES.trackEnd ? 2 : 3;
        if (step !== active) {
          active = step;
          stepEls.forEach((el, i) => {
            el.classList.toggle("on", i === step);
            el.classList.toggle("done", i < step);
          });
          screens.forEach((el, i) => el.classList.toggle("on", i === step));
        }
        if (meter) meter.style.transform = `scaleX(${p})`;
        if (mins) mins.textContent = String(Math.round(smooth(PHASES.order, PHASES.trackEnd, p) * 41));
        if (arrived) {
          const a = smooth(PHASES.trackEnd, 0.95, p);
          arrived.style.opacity = String(a);
          if (eta) eta.style.opacity = String(1 - a);
          arrived.style.transform = `translate(-50%, ${(1 - a) * 20}px) scale(${0.96 + a * 0.04})`;
          arrivedDigits.forEach((d, i) => {
            const k = smooth(0.9 + i * 0.02, 0.95 + i * 0.02, p);
            d.style.transform = `rotateX(${(1 - k) * 90}deg)`;
          });
        }
      };
      if (reduced) render(1);
      else {
        render(0);
        ScrollTrigger.create({ trigger: how, start: "top top", end: "bottom bottom", onUpdate: (st) => render(st.progress), onRefresh: (st) => render(st.progress) });
      }
    }

    // ---- reveals ----
    if (!reduced) {
      ScrollTrigger.batch(".reveal", {
        start: "top 86%",
        onEnter: (els) => gsap.to(els, {
          opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08, overwrite: true,
          onComplete() { els.forEach((e) => { gsap.set(e, { clearProps: "transform" }); e.classList.add("in"); }); },
        }),
      });
    }

    // ---- audience rail: vertical scroll drives lateral travel ----
    const aud = $(".aud");
    const rail = $(".rail");
    if (aud && rail && !reduced) {
      const distance = () => Math.max(0, rail.scrollWidth - innerWidth);
      const size = () => {
        aud.style.height = `${innerHeight + distance()}px`;
      };
      size();
      ScrollTrigger.addEventListener("refreshInit", size);
      cleanups.push(() => ScrollTrigger.removeEventListener("refreshInit", size));
      gsap.to(rail, { x: () => -distance(), ease: "none", scrollTrigger: { trigger: aud, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true } });
      $$(".au .art").forEach((art) => {
        gsap.fromTo(art, { rotate: -18, yPercent: 20 }, { rotate: 8, yPercent: -10, ease: "none", scrollTrigger: { trigger: aud, start: "top top", end: "bottom bottom", scrub: true } });
      });
    }

    // ---- trust: code digits flip in ----
    if (!reduced && $(".rider")) {
      gsap.from(".code .d b", { rotateX: -90, opacity: 0, duration: 0.8, ease: "back.out(2)", stagger: 0.1, scrollTrigger: { trigger: ".rider", start: "top 70%" } });
      gsap.from(".rider .chk li", { x: 30, opacity: 0, duration: 0.8, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: ".rider", start: "top 75%" } });
    }

    // ---- pointer tilt on cards ----
    if (!reduced && matchMedia("(hover: hover)").matches) {
      $$(".tilt").forEach((el) => {
        const rx = gsap.quickTo(el, "rotateX", { duration: 0.6, ease: "power3.out" });
        const ry = gsap.quickTo(el, "rotateY", { duration: 0.6, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 12);
          rx(((e.clientY - r.top) / r.height - 0.5) * -10);
        };
        const leave = () => { rx(0); ry(0); };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
      });
    }
  });

  // Fonts change line lengths, so measure once they're in.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    cleanups.forEach((c) => c());
    ctx.revert();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  };
}
