"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Link from "./SiteLink";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Slow in, slow out. */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Pins a stage while its section scrolls past and reports how far through it the reader is (0 → 1). Each slide gets
 *  a short hold at the start and end so the first and last are seen in full. */
function useScrollStage(count: number, onFrame: (f: number) => void) {
  const section = useRef<HTMLElement>(null);
  const frame = useRef(onFrame);
  useLayoutEffect(() => { frame.current = onFrame; });
  const [still, setStill] = useState(false);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(reduce.matches);
    queueMicrotask(sync);
    reduce.addEventListener("change", sync);
    let raf = 0;
    const tick = () => {
      raf = 0;
      const el = section.current;
      if (!el || reduce.matches) return;
      const r = el.getBoundingClientRect();
      const travel = Math.max(1, r.height - innerHeight);
      const p = clamp(-r.top / travel);
      // A little hold before the first change and after the last.
      frame.current(clamp((p * (count - 1 + 0.5)) - 0.25, 0, count - 1));
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); reduce.removeEventListener("change", sync); cancelAnimationFrame(raf); };
  }, [count]);
  /** Scroll so slide i is the one showing. */
  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const travel = el.offsetHeight - innerHeight;
    const p = (i + 0.25) / (count - 1 + 0.5);
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * travel + 2, behavior: "smooth" });
  };
  return { section, still, goTo };
}

const tick = (n: number) => String(n + 1).padStart(2, "0");
const Arrow = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>;
/** A slowly turning circular badge with the brand line around it. */
function Badge({ text, refEl }: { text: string; refEl: (el: SVGSVGElement | null) => void }) {
  return <svg className="show-badge" viewBox="0 0 120 120" aria-hidden="true" ref={refEl}>
    <defs><path id="show-badge-ring" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
    <circle cx="60" cy="60" r="57" />
    <text><textPath href="#show-badge-ring" startOffset="0">{`${text} · ${text} · `}</textPath></text>
    <circle className="show-badge-dot" cx="60" cy="60" r="6" />
  </svg>;
}

/** Industries: six photo panels side by side. While you scroll, the current industry's panel opens wide to show its
 *  photo and name, and the others close into slim strips with their names turned on end. */
export function IndustryShow({ heading, intro, items }: { heading: ReactNode; intro: ReactNode; items: { name: string; image: string; alt: string }[]; badge?: string }) {
  const [active, setActive] = useState(0);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const last = Math.max(1, items.length - 1);
  const { section, still, goTo } = useScrollStage(items.length, (f) => {
    items.forEach((_, i) => {
      const el = panels.current[i];
      if (!el) return;
      const w = ease(clamp(1 - Math.abs(f - i)));       // 1 = fully open
      el.style.flexGrow = (1 + w * 9).toFixed(3);
      el.style.setProperty("--w", w.toFixed(3));
    });
    if (bar.current) bar.current.style.transform = `scaleX(${(f / last).toFixed(4)})`;
    setActive(Math.round(f));
  });
  return (
    <section className={`ind-show${still ? " is-still" : ""}`} ref={section} style={{ ["--n" as string]: items.length }} id="industries">
      <div className="ind-stage">
        <div className="show-grid-lines" aria-hidden="true" />
        <div className="wrap ind-head">
          <div className="ind-title">
            <div className="ind-eyebrow">{heading}</div>
            <div className="ind-intro">{intro}</div>
          </div>
          <div className="ind-count" aria-hidden="true"><b>{tick(active)}</b><span>/ {tick(items.length - 1)}</span></div>
        </div>
        <div className="wrap ind-panels">
          {items.map((it, i) => <div className={`ind-panel${active === i ? " is-active" : ""}`} key={it.name} ref={(el) => { panels.current[i] = el; }} style={{ flexGrow: i === 0 ? 10 : 1, ["--w" as string]: i === 0 ? 1 : 0 }}>
            <img src={it.image} alt={i === active ? it.alt : ""} loading={i < 3 ? "eager" : "lazy"} />
            <span className="ind-panel-shade" aria-hidden="true" />
            <button type="button" className="ind-panel-strip" onClick={() => goTo(i)} aria-label={it.name} tabIndex={active === i ? -1 : 0}><b>{tick(i)}</b><span>{it.name}</span></button>
            <div className="ind-panel-caption" aria-hidden={active === i ? undefined : true}><b>{tick(i)}</b><strong>{it.name}</strong></div>
          </div>)}
        </div>
        <div className="wrap ind-progress" aria-hidden="true"><span className="ind-progress-bar"><span ref={bar} /></span></div>
      </div>
    </section>
  );
}

type Range = { slug: string; collection: string; name: string; description: string; image: string; alt: string; swatches: string[]; uses: string };
const SLATS = 7;
/** Product ranges: each new range is put up like cladding. Its photo arrives in vertical panel slats that slide in one
 *  after another, alternately from above and below, while the photo settles from a slight zoom. The details change
 *  beside it, a large outline number counts up, and a ring fills with the progress. */
export function RangeShow({ title, lead, ranges, exploreLabel, allHref, allLabel }: { title: string; lead: string; ranges: Range[]; exploreLabel: string; allHref: string; allLabel: string }) {
  const [active, setActive] = useState(0);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const fill = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const last = Math.max(1, ranges.length - 1);
  const { section, still, goTo } = useScrollStage(ranges.length, (f) => {
    ranges.forEach((_, i) => {
      const slide = slides.current[i];
      if (!slide) return;
      const e = i === 0 ? 1 : clamp(f - i + 1);       // how far this range has been put up
      const after = ease(clamp(f - i));               // how long since it was complete
      [...slide.children].forEach((slat, k) => {
        const el = slat as HTMLElement;
        if (!el.classList.contains("range-slat")) return;
        const local = ease(clamp(e * 1.55 - (k / (SLATS - 1)) * 0.55));
        const dir = k % 2 ? -1 : 1;
        el.style.transform = `translateY(${((1 - local) * 102 * dir).toFixed(2)}%)`;
        const img = el.firstElementChild as HTMLElement | null;
        if (img) img.style.transform = `scale(${(1.14 - e * 0.1 - after * 0.03).toFixed(4)})`;
      });
      slide.style.filter = after > 0 && i < ranges.length - 1 ? `brightness(${(1 - after * 0.25).toFixed(3)})` : "";
    });
    if (fill.current) fill.current.style.transform = `scaleX(${(f / last).toFixed(4)})`;
    if (ring.current) ring.current.style.strokeDashoffset = String((1 - f / last) * 100);
    setActive(Math.round(f));
  });
  const r = ranges[active];
  return (
    <section className={`range-show${still ? " is-still" : ""}`} ref={section} style={{ ["--n" as string]: ranges.length, ["--slats" as string]: SLATS }} id="materials">
      <div className="range-stage">
        <div className="show-grid-lines" aria-hidden="true" />
        <div className="wrap range-head">
          <div><p className="eyebrow">{lead}</p><h2>{title}</h2></div>
          <Link className="company-leader-more range-all" href={allHref}>{allLabel}<span className="card-arrow"><Arrow /></span></Link>
        </div>
        <div className="wrap range-body">
          <div className="range-info">
            <div className="range-meta">
              <div className="range-ring" aria-hidden="true">
                <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" pathLength={100} /><circle ref={ring} cx="20" cy="20" r="18" pathLength={100} /></svg>
                <b>{tick(active)}</b>
              </div>
              <span>{tick(active)} / {tick(ranges.length - 1)}</span>
            </div>
            <div className="range-copy" key={r.slug}>
              <p className="eyebrow">{r.collection}</p>
              <h3>{r.name}</h3>
              <p>{r.description}</p>
              <div className="range-swatches" aria-hidden="true">{r.swatches.map((hex, i) => <span key={i} style={{ background: hex, animationDelay: `${120 + i * 45}ms` }} />)}</div>
              <Link className="company-leader-more range-explore" href={`/products/${r.slug}`}>{exploreLabel}<span className="card-arrow"><Arrow /></span></Link>
            </div>
          </div>
          <div className="range-frame">
            {ranges.map((x, i) => <div className="range-slide" key={x.slug} ref={(el) => { slides.current[i] = el; }} style={{ zIndex: i + 1 }} role="img" aria-label={i === active ? x.alt : undefined} aria-hidden={i === active ? undefined : true}>
              {Array.from({ length: SLATS }, (_, k) => <span className="range-slat" key={k} style={{ ["--k" as string]: k }}><img src={x.image} alt="" loading={i < 2 ? "eager" : "lazy"} /></span>)}
            </div>)}
            <span className="range-tag" key={`t-${r.slug}`}>{r.collection}</span>
          </div>
        </div>
        <div className="wrap range-progress">
          <span className="range-bar" aria-hidden="true"><span ref={fill} /></span>
          {ranges.map((x, i) => <button type="button" key={x.slug} className={active === i ? "is-active" : ""} onClick={() => goTo(i)}><b>{tick(i)}</b>{x.collection}</button>)}
        </div>
      </div>
    </section>
  );
}
