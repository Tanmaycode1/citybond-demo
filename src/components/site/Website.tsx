"use client";
/* eslint-disable @next/next/no-img-element */
import Link, { usePageScroll } from "./SiteLink";
import { storyProgress } from "@/lib/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import type { SiteContent, ContentPage, Product } from "@/lib/cms/schema";
import { EnquiryForm } from "./forms";
import { TabIndicator, useSlideOnChange } from "./Slide";
import { RangeShow } from "./ScrollShows";
import type { OriginalPage } from "@/lib/cms/original-copy-schema";
import { SurfaceWaves } from "./SurfaceWaves";
import { Blog } from "./Blog";
import { HomeContent } from "./HomeContent";
import { NeutralWallVisualizer as WallVisualizer } from "./NeutralWallVisualizer";
import type { BlogView } from "@/lib/blog";
import { canonicalPath, sitemapPaths } from "@/lib/routes";
import { emptyProductFilters, filterCatalogue } from "@/lib/product-filters";
import { JourneyRoleContext, DraftPreviewContext } from "./JourneyContext";
import { navigationWithProducts } from "@/lib/product-navigation";
import { useInnerMotion } from "./useInnerMotion";
import networkBoundary from "@/data/network-map.json";
import { useHomeExplore } from "./useHomeExplore";
import {
  OriginalCopy,
  OriginalBlocks,
  OriginalPageContext,
  useOriginalPage,
} from "./OriginalCopy";
const Context = createContext<SiteContent>(null!);
export const useContent = () => useContext(Context);
// Stock photos are no longer labelled on the page (their credits stay in content/stock-assets.json).
function photoCaption(src: string, ui: SiteContent["ui"]): string | null {
  void src; void ui;
  return null;
}
const Arrow = () => <span aria-hidden="true">↗</span>;
/** Arrow drawn as an icon, for the round arrow buttons on card photos. */
const CardArrow = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M9 7h8v8" /></svg>;
export function Button({
  href,
  children,
  light = false,
}: {
  href: string;
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <Link className={`button ${light ? "light" : ""}`} href={href}>
      {children}
      <Arrow />
    </Link>
  );
}
export function Photo({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return src ? (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
    />
  ) : (
    <div className={`material-placeholder ${className}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
function Header() {
  const c = useContent();
  const navigation = navigationWithProducts(c);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  return (
    <>
      <a className="skip" href="#main">
        {c.ui.skip}
      </a>
      <header className={`site-header grouped-header header-${c.site.headerStyle}`}>
        <Link href="/" aria-label={c.site.name}>
          <img className="logo" src={c.site.logo} alt={c.site.name} />
        </Link>
        <nav id="primary-navigation" aria-label={c.ui.menu} className={open ? "open" : ""}>
          {navigation.map((l) =>
            l.children?.length ? (
              <div
                className="nav-item"
                key={l.label}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget))
                    setDropdown(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setDropdown(null);
                    e.currentTarget.querySelector("button")?.focus();
                  }
                }}
              >
                <button
                  aria-expanded={dropdown === l.label}
                  aria-controls={`nav-${navigation.indexOf(l)}`}
                  onClick={() => {
                    setDropdown(dropdown === l.label ? null : l.label);
                    setMobileGroup(null);
                  }}
                >
                  {l.label}
                  <svg className="nav-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                {dropdown === l.label && (
                  <div
                    className="nav-dropdown grouped-dropdown"
                    id={`nav-${navigation.indexOf(l)}`}
                  >
                    {Array.from(new Set(l.children.map((child) => child.group || "Explore"))).map((group) => (
                      <section className={`nav-group ${mobileGroup === group ? "group-expanded" : ""}`} key={group} aria-label={group}>
                        <h2 className="desktop-group-title">{group}</h2>
                        <button className="mobile-group-toggle" aria-expanded={mobileGroup === group} aria-controls={`nav-${navigation.indexOf(l)}-group-${l.children.findIndex(child => (child.group || "Explore") === group)}`} onClick={() => setMobileGroup(mobileGroup === group ? null : group)}>
                          {group}<span aria-hidden="true">{mobileGroup === group ? "−" : "+"}</span>
                        </button>
                        <ul id={`nav-${navigation.indexOf(l)}-group-${l.children.findIndex(child => (child.group || "Explore") === group)}`} className={group === "Cities" ? "nav-city-list" : undefined}>
                    {l.children.filter((child) => (child.group || "Explore") === group).map((child) => (
                      <li key={child.href}>
                      <Link
                        href={child.href}
                        key={child.href}
                        onClick={() => {
                          setOpen(false);
                          setDropdown(null);
                        }}
                      >
                        {child.label}
                      </Link>
                      </li>
                    ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link onClick={() => setOpen(false)} key={l.href} href={l.href}>
                {l.label}
              </Link>
            ),
          )}
          <Link className="mobile-contact" href="/contact" onClick={() => { setOpen(false); setDropdown(null); }}>
            {c.ui.contact}
          </Link>
        </nav>
        <div className="header-actions">
          <Link className="header-contact" href="/contact">
            {c.ui.contact}
            <svg className="header-contact-arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M9 7h8v8" /></svg>
          </Link>
          <Link className="header-visualize" href="/visualizer">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8z" /><path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z" /></svg>
            {c.ui.headerVisualize}
          </Link>
        </div>
        <button
          className="menu-toggle"
          aria-controls="primary-navigation"
          aria-expanded={open}
          aria-label={open ? c.ui.close : c.ui.menu}
          onClick={() => { setOpen(!open); setDropdown(null); setMobileGroup(null); }}
        >
          {open ? "×" : "☰"}
        </button>
      </header>
    </>
  );
}
/** Links in this group sit in the bottom row; every other group is a column. */
const FOOTER_LEGAL_GROUP = "Information";

function Footer() {
  const c = useContent();
  const links = c.site.footerLinks.map(link => ({ ...link, group: link.group || "Explore" }));
  const legal = links.filter(link => link.group === FOOTER_LEGAL_GROUP);
  const groups = [...new Set(links.map(link => link.group))].filter(group => group !== FOOTER_LEGAL_GROUP);
  return (
    <footer className="artistic-footer">
      {c.site.footerImage && <img className="footer-photo" src={c.site.footerImage} alt="" loading="lazy" decoding="async" />}
      <div className="wrap">
        <div className="footer-directory">
          <div className="footer-contact">
            <Link className="footer-wordmark" href="/" aria-label={c.site.name}>
              <img src={c.site.footerLogo || c.site.logo} alt={c.site.name + " — " + c.site.tagline} />
            </Link>
            <a href={`tel:${c.site.phone.replaceAll(" ", "")}`}>{c.site.phone}</a>
            <a href={`mailto:${c.site.email}`}>{c.site.email}</a>
            <address>{c.site.address}</address>
            {c.site.social.length > 0 && <div className="footer-social">{c.site.social.map(link => <a href={link.href} key={link.href}>{link.label}<Arrow /></a>)}</div>}
          </div>
          <nav className="footer-navigation" aria-label={c.ui.footerNavigation}>
            {groups.map(group => <section key={group}>
              <h3>{group}</h3>
              <ul>{links.filter(link => link.group === group).map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
            </section>)}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {c.ui.copyright}</span>
          {legal.length > 0 && <ul className="footer-legal">{legal.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>}
        </div>
      </div>
    </footer>
  );
}
function Intro({
  page,
  compact = false,
}: {
  page: ContentPage;
  compact?: boolean;
}) {
  const original = useOriginalPage();
  return (
    <section className={`intro wrap ${compact ? "compact" : ""}`}>
      <p className="eyebrow">{page.eyebrow}</p>
      <h1>
        {original?.title || page.title}
        {!original && (
          <>
            <br />
            <em>{page.accent}</em>
          </>
        )}
      </h1>
      <p className="intro-description">
        {original ? original.description : page.description}
      </p>
    </section>
  );
}
function SectionHead({
  eyebrow,
  title,
  description,
  href,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
}) {
  const c = useContent();
  return (
    <div className="section-head reveal">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link className="text-link" href={href}>
          {c.ui.viewAll}
          <Arrow />
        </Link>
      )}
    </div>
  );
}
function Hero({ role, exploreHome = false, onExplore }: { role?: SiteContent["roles"][number]; exploreHome?: boolean; onExplore?: () => void }) {
  const c = useContent();
  const original = useOriginalPage();
  const [active, setActive] = useState(c.roles[0].id);
  const activePhoto = role?.image || c.roles.find(r => r.id === active)?.image || c.home.image;
  return (
    <section
      className={`entry ${role ? "role-entry" : ""} ${original?.route === "" ? "editorial-entry" : ""}`}
    >
      <div className="entry-copy">
        <p className="eyebrow">
          <span className="tiny-plus">+</span>
          {role ? role.label : c.home.eyebrow}
        </p>
        <h1>
          {original?.title || role?.title || c.home.title}
          {!original && (
            <>
              <br />
              <em>{role?.accent || c.home.accent}</em>
            </>
          )}
        </h1>
        <p className="entry-description">
          {original
            ? original.description
            : role?.description || c.home.description}
        </p>
        {role ? (
          <div className="entry-cta">
            <Button href={role.cta.href}>{role.cta.label}</Button>
            <Link className="perspective-switch" href="/#perspective">
              {c.ui.chooseRole} ↗
            </Link>
          </div>
        ) : (
          <div className="entry-roles" id="perspective">
            <p className="eyebrow">{c.home.rolePrompt}</p>
            <div>
              {c.roles.map((r, i) => (
                <Link
                  key={r.id}
                  href={`/for/${r.id}`}
                  onMouseEnter={() => setActive(r.id)}
                  onFocus={() => setActive(r.id)}
                  className={active === r.id ? "active" : ""}
                >
                  <span className="role-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <strong>{r.label}</strong>
                    <small>{r.hint}</small>
                  </span>
                  <Arrow />
                </Link>
              ))}
            </div>
          </div>
        )}
        <div className="entry-foot">
          <span>{c.site.tagline}</span>
          {!role ? (
            <button type="button" className="home-explore-action" onClick={onExplore} aria-expanded={exploreHome} aria-controls="home-discovery">
              {c.ui.exploreCitybond}
              <span className="home-explore-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 4v16m-6-6 6 6 6-6" /></svg>
              </span>
            </button>
          ) : (
            <Link href="#material-story">{c.ui.scroll}<span aria-hidden="true">↓</span></Link>
          )}
        </div>
      </div>
      <div className="entry-visual">
        {/* Each audience shows its own photo; Architect is active first, the others fade in on hover or focus. */}
        {role ? <Photo
          src={role.image || c.home.image}
          alt={role.imageAlt || c.home.imageAlt}
          eager
        /> : c.roles.map((r, i) => <img
          key={r.id}
          className={`entry-role-photo${active === r.id ? " is-active" : ""}`}
          src={r.image || c.home.image}
          alt={active === r.id ? r.imageAlt || c.home.imageAlt : ""}
          aria-hidden={active === r.id ? undefined : true}
          loading={i ? "lazy" : "eager"}
        />)}
        <div className="entry-shade" />
        <div className="sample-fan" aria-hidden="true">
          <i className="sample-wood" />
          <i className="sample-stone" />
          <i
            className="sample-colour"
            style={{
              background: [
                "#201E57",
                "#DA1F1C",
                "#61607F",
                "#333542",
                "#444456",
                "#B5B4DB",
              ][c.roles.findIndex((r) => r.id === active)],
            }}
          />
        </div>
        {photoCaption(activePhoto, c.ui) && (
          <div className="entry-image-foot">
            <span>{photoCaption(activePhoto, c.ui)}</span>
          </div>
        )}
      </div>
    </section>
  );
}
function ScrollStory() {
  const c = useContent();
  const ref = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let dirty = true;
    let lastTime = 0;
    let displayed = 0;
    let assembly = 0;
    let target = { progress: 0, assembly: 0, chapter: 0 };
    let currentChapter = -1;
    const measure = () => {
      if (!el.offsetHeight) {
        target = { progress: 0, assembly: 0, chapter: 0 };
        dirty = false;
        return;
      }
      const header = document.querySelector(".site-header")?.getBoundingClientRect().height || 84;
      el.style.setProperty("--story-header", header + "px");
      const sticky = el.querySelector<HTMLElement>(".story-sticky");
      const viewport = (sticky?.offsetHeight || innerHeight - header) + header;
      target = storyProgress(el.getBoundingClientRect().top, el.offsetHeight, viewport, header);
      dirty = false;
    };
    const update = (time: number) => {
      frame = 0;
      if (dirty) measure();
      const elapsed = lastTime ? Math.min(64, time - lastTime) : 16.67;
      lastTime = time;
      const blend = 1 - Math.exp(-elapsed / 110);
      if (media.matches) { displayed = 1; assembly = 1; }
      else {
        displayed += (target.progress - displayed) * blend;
        assembly += (target.assembly - assembly) * blend;
        if (Math.abs(target.progress - displayed) < 0.0001) displayed = target.progress;
        if (Math.abs(target.assembly - assembly) < 0.0001) assembly = target.assembly;
      }
      el.style.setProperty("--assembly", String(assembly));
      el.style.setProperty("--progress", String(displayed));
      const next = Math.min(2, Math.floor(displayed * 3));
      if (next !== currentChapter) { currentChapter = next; setChapter(next); }
      if (visible && !media.matches && (displayed !== target.progress || assembly !== target.assembly))
        frame = requestAnimationFrame(update);
    };
    const schedule = () => {
      dirty = true;
      if (visible && !frame) { lastTime = 0; frame = requestAnimationFrame(update); }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else { cancelAnimationFrame(frame); frame = 0; lastTime = 0; }
    }, { rootMargin: "150px" });
    const resize = new ResizeObserver(schedule);
    resize.observe(el);
    const sticky = el.querySelector(".story-sticky");
    if (sticky) resize.observe(sticky);
    observer.observe(el);
    measure();
    displayed = media.matches ? 1 : target.progress;
    assembly = media.matches ? 1 : target.assembly;
    update(performance.now());
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    media.addEventListener("change", schedule);
    return () => {
      observer.disconnect(); resize.disconnect();
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      media.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <section className="scroll-story" id="material-story" ref={ref} tabIndex={-1} aria-label={c.home.scrollTitle}>
      <div className="story-sticky">
        <div className="story-top">
          <p className="eyebrow">{c.home.scrollEyebrow}</p>
          <span>{c.ui.storyInstruction} ↓</span>
        </div>
        <div className="story-heading">
          <h2>
            {c.home.scrollTitle}
            <br />
            <em>{c.home.scrollAccent}</em>
          </h2>
        </div>
        <div
          className="panel-scene"
          role="img"
          aria-label={c.home.scrollImageAlt}
        >
          <div className="scene-outline" />
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <div
              className="facade-panel"
              key={n}
              style={
                {
                  "--i": n,
                  "--offset-x": `${(n - 2.5) * 12}px`,
                  "--offset-y": `${[20, -12, 8, -8, 12, -20][n]}px`,
                  "--rotation": `${[-3, -2, -1, 1, 2, 3][n]}deg`,
                } as CSSProperties
              }
            >
              <img
                src={c.home.scrollImage}
                alt=""
                aria-hidden="true"
                loading="lazy"
              />
            </div>
          ))}
          {photoCaption(c.home.scrollImage, c.ui) && <span className="scene-caption">{photoCaption(c.home.scrollImage, c.ui)}</span>}
        </div>
        <div className="story-bottom">
          <div className="story-chapter">
            <span className="chapter-count">0{chapter + 1}</span>
            <div>
              <h3>{c.home.chapters[chapter].title}</h3>
              <p>{c.home.chapters[chapter].text}</p>
            </div>
          </div>
          <div className="story-steps" aria-label={c.ui.progress}>
            {[c.ui.storyMaterial, c.ui.storyDimension, c.ui.storySpace].map(
              (label, n) => (
                <div key={n} className={n <= chapter ? "active" : ""}>
                  <i />
                  <span>
                    0{n + 1} {label}
                  </span>
                </div>
              ),
            )}
          </div>
        </div>
        <div className="story-progress" />
      </div>
    </section>
  );
}
function ProductCard({ p, index = 0, collection = false }: { p: Product; index?: number; collection?: boolean }) {
  const c = useContent();
  const finish = collection ? p.finishes[0] : undefined;
  return (
    <Link className="product-card reveal" href={`/products/${p.slug}`}>
      <div className="card-photo">
        {finish && !finish.image ? <div className="swatch-tile" style={{ background: finish.hex }} aria-label={finish.name} /> : <Photo src={finish?.image || p.image} alt={finish?.name || p.imageAlt} />}
        <span className="card-index">{String(index + 1).padStart(2, "0")}</span>
        <span className="card-arrow">
          <CardArrow />
        </span>
      </div>
      <div className="card-heading">
        <h3>{p.name}</h3>
        <span>{p.category}</span>
      </div>
      <p>{finish?.name || p.collection}</p>
      <span className="sr-only">{c.ui.explore}</span>
    </Link>
  );
}
function ProductSection({
  hideHeading = false,
  linkBelow = false,
}: { hideHeading?: boolean; linkBelow?: boolean } = {}) {
  const c = useContent();
  const [active, setActive] = useState(0);
  const picks = [
    "wooden-series",
    "lamio-series",
    "metallic-series",
    "solid-series",
  ]
    .map((id) => c.products.find((p) => p.slug === id))
    .filter(Boolean) as Product[];
  if (!picks.length) return null;
  const selected = picks[Math.min(active, picks.length - 1)];
  return (
    <section className="material-edit palette-surface wrap section" id="materials">
      <SurfaceWaves />
      {!hideHeading && (
        <SectionHead
          eyebrow={c.ui.materialLibrary}
          title={c.home.productsTitle}
          description={c.home.productsDescription}
          href={linkBelow ? undefined : "/products"}
        />
      )}
      <div
        className="material-tabs"
        role="tablist"
        aria-label={c.ui.materialLibrary}
      >
        {picks.map((p, i) => (
          <button
            key={p.slug}
            id={`material-tab-${i}`}
            role="tab"
            aria-selected={active === i}
            aria-controls="material-panel"
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? picks.length - 1
                      : (i + (e.key === "ArrowLeft" ? -1 : 1) + picks.length) %
                        picks.length;
                setActive(next);
                document.getElementById(`material-tab-${next}`)?.focus();
              }
            }}
          >
            <span>0{i + 1}</span>
            {p.collection}
            <Arrow />
          </button>
        ))}
      </div>
      <div
        id="material-panel"
        role="tabpanel"
        aria-labelledby={`material-tab-${active}`}
        className="material-panel"
      >
        <div className="material-photo">
          <Photo
            key={selected.image}
            src={selected.image}
            alt={selected.imageAlt}
          />
        </div>
        <div className="material-copy" key={selected.slug}>
          <p className="eyebrow">
            {selected.category} / {selected.name}
          </p>
          <h3>
            {selected.name}
            <em>{selected.finishes[0]?.name || selected.collection}.</em>
          </h3>
          <p>{selected.description}</p>
          <div className="material-swatches">
            {selected.finishes.map((f) => (
              <span key={f.name} style={{ background: f.hex }} title={f.name} />
            ))}
            <span>{selected.finishes[0]?.name || selected.collection}</span>
          </div>
          <Link className="text-link" href={`/products/${selected.slug}`}>
            {c.ui.explore}
            <Arrow />
          </Link>
          <p className="material-use">{selected.applications.join(" / ")}</p>
        </div>
      </div>
      <div className="material-foot">
        <p>{c.ui.finishNote}</p>
        <Link className="text-link" href="/collections">
          {c.ui.collectionLink}
          <Arrow />
        </Link>
      </div>
    </section>
  );
}
function ProjectSection({
  hideHeading = false,
  linkBelow = false,
  categories = [],
}: { hideHeading?: boolean; linkBelow?: boolean; categories?: string[] } = {}) {
  const c = useContent();
  return (
    <section className="project-section section">
      <div className="wrap">
        {!hideHeading && (
          <SectionHead
            title={c.home.projectsTitle}
            description={c.home.projectsDescription}
            href={linkBelow ? undefined : "/projects"}
          />
        )}
        {/* The latest six as a slow marquee (it pauses on hover or focus); the second copy only closes the loop. */}
        <ProjectMarquee projects={c.projects.filter(p => !categories.length || categories.includes(p.category)).slice(0, 6)} />
        <div className="home-section-more"><Link className="company-leader-more" href="/projects">{c.ui.projectAll}<span className="card-arrow"><CardArrow /></span></Link></div>
      </div>
    </section>
  );
}
function ProjectMarquee({ projects }: { projects: SiteContent["projects"] }) {
  const card = (p: SiteContent["projects"][number], i: number, copy: boolean) => <li key={p.slug}>
    <Link className="projects-card" href={`/projects/${p.slug}`} tabIndex={copy ? -1 : undefined}>
      <span className="projects-card-photo"><img src={p.image} alt={copy ? "" : p.imageAlt} loading="lazy" /><span className="card-arrow"><CardArrow /></span>
        <span className="home-project-overlay"><span className="home-project-num">{String(i + 1).padStart(2, "0")}</span><strong>{p.name}</strong><small>{projectMeta(p)}</small></span>
      </span>
    </Link>
  </li>;
  return <div className="home-project-marquee">
    <div className="home-project-track">
      <ul>{projects.map((p, i) => card(p, i, false))}</ul>
      {projects.length > 3 && <ul aria-hidden="true">{projects.map((p, i) => card(p, i, true))}</ul>}
    </div>
  </div>;
}
function ProjectCard({ p }: { p: SiteContent["projects"][number] }) {
  const c = useContent();
  return (
    <Link className="project-card reveal" href={`/projects/${p.slug}`}>
      <div className="card-photo">
        <Photo src={p.image} alt={p.imageAlt} />
        <span className="card-arrow">
          <CardArrow />
        </span>
      </div>
      <div className="card-heading">
        <h3>{p.name}</h3>
        <span>{p.location}</span>
      </div>
      <p>{p.category}</p>
    </Link>
  );
}
function AboutSection() {
  const c = useContent();
  return (
    <section className="about-section wrap section">
      <div className="about-image reveal">
        <Photo src={c.home.aboutImage} alt={c.home.aboutImageAlt} />
        {photoCaption(c.home.aboutImage, c.ui) && <span>{photoCaption(c.home.aboutImage, c.ui)}</span>}
      </div>
      <div className="about-copy reveal">
        <p className="eyebrow">{c.ui.learn}</p>
        <h2>{c.home.aboutTitle}</h2>
        <p>{c.home.aboutDescription}</p>
        <Button href="/about">{c.ui.learn}</Button>
      </div>
      <div className="stats">
        {c.home.stats.map((s) => (
          <div key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
function FeatureSection({ type }: { type: "visualiser" | "network" | "product-finder" }) {
  const c = useContent();
  const page = c.pages.find((p) => p.slug === type)!;
  return (
    <section className={`feature-band ${type}`}>
      <div className="wrap feature-inner">
        <div className="feature-image">
          <Photo src={page.image} alt={page.imageAlt} />
          {photoCaption(page.image, c.ui) && <span>{photoCaption(page.image, c.ui)}</span>}
        </div>
        <div className="feature-copy">
          <p className="eyebrow">{page.eyebrow}</p>
          <h2>{c.ui[type] || page.title}</h2>
          <p>{c.ui[`${type}Description`] || page.description}</p>
          <Button href={`/${type}`}>{c.ui[`${type}Cta`] || page.cta.label}</Button>
        </div>
      </div>
    </section>
  );
}
function SectionFooterLink({ href }: { href: string }) {
  const c = useContent();
  return <div className="section-footer-link"><Link className="text-link" href={href}>{c.ui.viewAll}<Arrow /></Link></div>;
}
function ResourcesSection({ linkBelow = false }: { linkBelow?: boolean } = {}) {
  const c = useContent();
  return (
    <section className="wrap section home-ideas">
      {/* Heading and line on the left, an outline "View all" pill top right, then three open cards. */}
      <div className="home-ideas-head">
        <div>
          <h2>{c.ui.resources.replace(/\.$/, "")}</h2>
          <p>{c.ui.resourcesDescription}</p>
        </div>
        {!linkBelow && <Link className="company-leader-more home-ideas-all" href="/resources">{c.ui.viewAll}<span className="card-arrow"><CardArrow /></span></Link>}
      </div>
      <div className="projects-grid home-ideas-grid">
        {c.resources.slice(0, 3).map((r) => <Link className="projects-card home-idea" href={`/resources/${r.slug}`} key={r.slug}>
          <span className="projects-card-photo"><img src={r.image} alt={r.imageAlt} loading="lazy" /><span className="card-arrow"><CardArrow /></span></span>
          <span className="projects-card-text"><span className="home-idea-type">{r.type}</span><strong>{r.title}</strong><small>{r.description}</small></span>
        </Link>)}
      </div>
      {linkBelow && <SectionFooterLink href="/resources" />}
    </section>
  );
}
function ResourceCard({ r, reveal = true }: { r: SiteContent["resources"][number]; reveal?: boolean }) {
  return (
    <Link className={`resource-card${reveal ? " reveal" : ""}`} href={`/resources/${r.slug}`}>
      <div className="card-photo">
        <Photo src={r.image} alt={r.imageAlt} />
        <span className="card-arrow">
          <CardArrow />
        </span>
      </div>
      <p className="eyebrow">{r.type}</p>
      <h3>{r.title}</h3>
      <p>{r.description}</p>
    </Link>
  );
}
function ContactSection() {
  const c = useContent();
  // The Contact page's image doubles as the photo in this closing card (editable in the portal).
  const contactImage = c.pages.find((p) => p.slug === "contact")?.image;
  return (
    <section className="contact-band">
      <div className="wrap">
        <div className="contact-card" style={contactImage ? { "--contact-image": `url("${contactImage}")` } as React.CSSProperties : undefined}>
          <div className="contact-card-copy">
            <p className="eyebrow">{c.site.tagline}</p>
            <h2>{c.home.contactTitle}</h2>
          </div>
          <div className="contact-card-actions">
            <p>{c.home.contactDescription}</p>
            <div>
              <Button href="/contact">{c.ui.contact}</Button>
              {c.site.phone && <a className="contact-card-call" href={`tel:${c.site.phone.replaceAll(" ", "")}`}>{c.ui.contactBandCall} <strong>{c.site.phone}</strong></a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
function Brands() {
  const c = useContent();
  return c.brands.length > 0 ? (
    <section className="brands wrap">
      <p className="eyebrow">{c.ui.partners}</p>
      <div>
        {c.brands.map((b) => (
          <span key={b.name}>
            {b.image ? <Photo src={b.image} alt={b.imageAlt} /> : b.name}
          </span>
        ))}
      </div>
    </section>
  ) : null;
}
function splitLead(quote: string) {
  const match = quote.trim().match(/^([\s\S]+?[.!?])\s+([\s\S]+)$/);
  return match ? [match[1], match[2]] : [quote.trim(), ""];
}
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]).join("").toUpperCase();
function TestimonialCard({ quote, name, detail, image, imageAlt }: { quote: string; name: string; detail?: string; image?: string; imageAlt?: string }) {
  const [lead, rest] = splitLead(quote);
  return <figure className="testimonial-card">
    <svg className="testimonial-mark" viewBox="0 0 48 36" aria-hidden="true"><path d="M0 36V21.6C0 8.4 6.2 1.2 18.6 0l1.8 5.4C13.6 7 10.4 10.8 10.2 16.2H19.8V36H0Zm28.2 0V21.6C28.2 8.4 34.4 1.2 46.8 0l1.2 5.4c-6.8 1.6-10 5.4-10.2 10.8H48V36H28.2Z" /></svg>
    <blockquote>
      <p className="testimonial-lead">{lead}</p>
      {rest && <p>{rest}</p>}
    </blockquote>
    <figcaption>
      {image ? <Photo src={image} alt={imageAlt || name} /> : <span className="testimonial-initials" aria-hidden="true">{initials(name)}</span>}
      <span><strong>{name}</strong>{detail && <span>{detail}</span>}</span>
    </figcaption>
  </figure>;
}
function Testimonials() {
  const c = useContent();
  return c.testimonials.length ? (
    <section className="wrap section testimonials">
      {c.testimonials.map((t, i) => (
        <TestimonialCard key={i} quote={t.quote} name={t.name} image={t.image} imageAlt={t.imageAlt}
          detail={t.company.startsWith(`${t.name}, `) ? t.company.slice(t.name.length + 2) : t.company === t.name ? undefined : t.company} />
      ))}
    </section>
  ) : null;
}
/** The audience page's original copy (the architect page has one), split into its intro, benefits, stories and call-back. */
function useAudienceCopy() {
  const original = useOriginalPage();
  const blocks = original?.route.startsWith("for/") ? original.blocks : [];
  const at = (id: string) => blocks.findIndex(block => block.id === id);
  const part = (from: string, to?: string) => at(from) < 0 ? [] : blocks.slice(at(from), to && at(to) >= 0 ? at(to) : undefined);
  const intro = blocks.slice(0, at("original-0002") >= 0 ? at("original-0002") : blocks.length);
  const why = part("original-0002", "original-0022");
  const stories = part("original-0022", "original-0027");
  const callback = part("original-0027");
  const benefits: { title: string; text: string }[] = [];
  why.forEach((block, i) => { if (/^\d{2}$/.test(block.text)) benefits.push({ title: why[i + 1]?.text || "", text: why[i + 2]?.text || "" }); });
  return {
    intro: intro.filter(block => block.type === "paragraph").map(block => block.text),
    why: why.length ? { title: why[0].text, lead: why[1]?.text || "" } : undefined,
    benefits,
    stories: stories.length ? { title: stories[0].text, items: Array.from({ length: Math.floor((stories.length - 1) / 2) }, (_, i) => ({ quote: stories[i * 2 + 1].text, who: stories[i * 2 + 2].text })) } : undefined,
    callback: callback.length ? { title: callback[0].text, text: callback[1]?.text || "" } : undefined,
  };
}
const Pill = ({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) =>
  <Link className={`company-leader-more aud-pill ${className}`} href={href}>{children}<span className="card-arrow"><CardArrow /></span></Link>;
/** "A palette of possibilities": three collections as open cards, with a View all pill to the full range. */
function AudienceProducts() {
  const c = useContent();
  return <section className="wrap aud-section aud-library">
    <div className="aud-head">
      <div><p className="eyebrow">{c.ui.materialLibrary}</p><h2>{c.home.productsTitle}</h2><p>{c.home.productsDescription}</p></div>
      <Pill href="/products">{c.ui.viewAll}</Pill>
    </div>
    <div className="aud-library-grid">
      {c.products.slice(0, 3).map(product => <Link className="projects-card aud-product" key={product.slug} href={`/products/${product.slug}`}>
        <span className="projects-card-photo"><img src={product.image} alt={product.imageAlt} loading="lazy" /><span className="card-arrow"><CardArrow /></span></span>
        <span className="projects-card-text"><small>{product.collection}</small><strong>{product.name}</strong>
          <span className="aud-product-finishes" aria-hidden="true">{product.finishes.slice(0, 6).map(finish => <i key={finish.name} style={{ background: finish.hex }} />)}</span>
        </span>
      </Link>)}
    </div>
  </section>;
}
/** Technical specifications: heading row, then the thickness and core options as five compact cards. */
function AudienceTechnical() {
  const c = useContent();
  const links = c.site.nav.flatMap(item => item.children || []).filter(item => ["Thickness", "Core options"].includes(item.group));
  // The short value on each card: "3 mm" from "3 mm ACP sheets", "FR" from "Fire retardant ACP", "LDPE" from "LDPE panels".
  const short = (label: string) => label.match(/^\d+\s*mm/i)?.[0] || (() => {
    const words = label.split(/\s+/).filter(w => !/^(acp|panels?|sheets?)$/i.test(w));
    return words.length === 1 ? words[0] : words.map(w => w[0]).join("");
  })();
  return <section className="wrap aud-section aud-tech">
    <div className="aud-head">
      <div><p className="eyebrow">{c.ui.audienceTechEyebrow}</p><h2>{c.ui.technicalSpecifications}</h2></div>
      <p>{c.ui.technicalDescription}</p>
    </div>
    <ul className="aud-tech-cards">{links.map(link => <li key={link.href}><Link href={link.href}>
      <small>{link.group}</small><strong>{short(link.label)}</strong><span>{link.label}</span>
      <span className="card-arrow"><CardArrow /></span>
    </Link></li>)}</ul>
  </section>;
}
/** One product as a wide photo banner with the copy over a navy fade (signage page: Metacity louvres). */
function AudienceProductFeature({ slug }: { slug: string }) {
  const c = useContent();
  const product = c.products.find(product => product.slug === slug);
  if (!product) return null;
  return <section className="wrap aud-section">
    <Link className="aud-banner" href={`/products/${product.slug}`}>
      <img src={product.image} alt="" loading="lazy" />
      <span className="aud-banner-copy">
        <span className="eyebrow">{product.category}</span>
        <strong>{product.name}</strong>
        <span className="aud-banner-text">{product.description || c.ui[`audienceFeature-${product.slug}`]}</span>
        <span className="aud-banner-cta">{c.ui.explore}<span className="card-arrow"><CardArrow /></span></span>
      </span>
    </Link>
  </section>;
}
function AudienceFinder() {
  const c = useContent();
  const page = c.pages.find(p => p.slug === "product-finder");
  if (!page) return null;
  return <section className="wrap aud-section aud-feature is-flipped">
    <div className="aud-feature-photo"><img src={page.image} alt={page.imageAlt} loading="lazy" /></div>
    <div className="aud-feature-copy"><p className="eyebrow">{page.eyebrow}</p><h2>{c.ui["product-finder"] || page.title}</h2><p>{c.ui["product-finderDescription"] || page.description}</p><Pill href="/product-finder">{c.ui["product-finderCta"] || page.cta.label}</Pill></div>
  </section>;
}
function AudienceBrands() {
  const c = useContent();
  if (!c.brands.length) return null;
  const half = Math.ceil(c.brands.length / 2);
  return <section className="home-brands wrap aud-section aud-brands">
    <h2>{c.ui.partners.replace(/\.$/, "")}</h2>
    {/* The same sliding logo rows as the home and Clientele pages. */}
    <div className="about-ticker about-logo-ticker home-logo-ticker">
      {[c.brands.slice(0, half), c.brands.slice(half)].filter(row => row.length).map((row, r) => <div className={`about-ticker-track${r ? " is-reverse" : ""}`} key={r}>
        {[0, 1].map(copy => <ul key={copy} aria-hidden={copy ? true : undefined}>
          {row.map(b => <li key={b.name}>{b.image ? <img src={b.image} alt={copy ? "" : b.imageAlt || b.name} /> : <span>{b.name}</span>}</li>)}
        </ul>)}
      </div>)}
    </div>
  </section>;
}
function AudienceAbout() {
  const c = useContent();
  const copy = useAudienceCopy();
  const icons = [
    <svg key="a" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="4.5" /><circle cx="16" cy="8" r="4.5" /><circle cx="12" cy="15" r="4.5" /></svg>,
    <svg key="b" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 21h18M5 21V9l7-5 7 5v12" /><path d="M9 21v-6h6v6" /></svg>,
    <svg key="c" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 12h18" /><circle cx="12" cy="12" r="8" /></svg>,
    <svg key="d" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="18" rx="1" /><rect x="14" y="3" width="7" height="10" rx="1" /><path d="M14 17h7M14 21h7" /></svg>,
    <svg key="e" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>,
    <svg key="f" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14a8 8 0 0 1 16 0" /><rect x="2" y="14" width="4" height="6" rx="1" /><rect x="18" y="14" width="4" height="6" rx="1" /></svg>,
  ];
  return <>
    {copy.why && copy.benefits.length > 0 && <section className="home-why2 aud-why">
      <span className="home-why2-word" aria-hidden="true">CityBond</span>
      <div className="wrap">
        <div className="home-why2-head reveal">
          <div><p className="eyebrow">{c.ui.homeBenefitEyebrow}</p><h2>{copy.why.title}</h2></div>
          <div className="home-prose"><p>{copy.why.lead}</p></div>
        </div>
        <ol className="home-why2-cards">
          {copy.benefits.map((b, i) => <li className="reveal" key={b.title} style={{ transitionDelay: `${(i % 3) * 90}ms` }}>
            <span className="home-why2-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <span className="home-why2-icon" aria-hidden="true">{icons[i % icons.length]}</span>
            <h3>{b.title}</h3><p>{b.text}</p>
          </li>)}
        </ol>
      </div>
    </section>}
    <section className="home-about wrap aud-section">
      <div className="home-about-image reveal"><img src={c.home.aboutImage} alt={c.home.aboutImageAlt} loading="lazy" /></div>
      <div className="home-about-copy reveal">
        <p className="eyebrow">{c.site.tagline}</p>
        <h2>{c.home.aboutTitle}</h2>
        <div className="home-prose"><p>{c.home.aboutDescription}</p></div>
        <Pill href="/about">{c.ui.learn}</Pill>
      </div>
    </section>
  </>;
}
function AudienceStories() {
  const c = useContent();
  const copy = useAudienceCopy();
  // The page's own stories first, then the shared testimonials, in the same open layout as the home page.
  const people = [
    ...(copy.stories?.items || []).map(s => {
      // "Name Role, Company": the name ends where the role (Director, Co-founder, …) begins.
      const m = s.who.match(/^(.+?)\s+((?:Director|Co-founder|Founder|CEO|Partner)\b.*)$/) || s.who.match(/^([^,]+),\s*(.*)$/);
      const name = (m?.[1] || s.who).trim();
      const first = name.split(/\s+/)[0]?.toLowerCase();
      return { quote: s.quote, name, detail: (m?.[2] || "").trim(), image: c.testimonials.find(t => t.name.toLowerCase().startsWith(first))?.image };
    }),
    ...c.testimonials.map(t => ({ quote: t.quote, name: t.name, detail: t.company.startsWith(`${t.name}, `) ? t.company.slice(t.name.length + 2) : "", image: t.image })),
  ].filter((p, i, all) => p.quote && all.findIndex(q => q.quote === p.quote) === i);
  if (!people.length) return null;
  return <section className="home-stories wrap about-stories no-photo careers-stories dealer-stories aud-stories">
    <div>
      <h2>{copy.stories?.title || c.ui.audienceStoriesTitle}</h2>
      <div className="careers-story-grid">
        {people.map(p => <figure key={p.quote}>
          <span aria-hidden="true">“</span>
          <blockquote>{p.quote}</blockquote>
          <figcaption>{p.image && <img src={p.image} alt="" loading="lazy" />}<span><strong>{p.name}</strong>{p.detail}</span></figcaption>
        </figure>)}
      </div>
    </div>
  </section>;
}
function AudiencePage({ role }: { role: SiteContent["roles"][number] }) {
  const c = useContent();
  const original = useOriginalPage();
  const copy = useAudienceCopy();
  const sections = {
    projects: <section className="home-projects aud-projects">
      <div className="wrap home-section-heading home-projects-head reveal">
        <div><h2>{c.home.projectsTitle}</h2><p className="home-projects-lead">{c.home.projectsDescription}</p></div>
        <Pill href="/projects" className="home-projects-all">{c.ui.projectAll}</Pill>
      </div>
      <ProjectSection hideHeading categories={role.projectCategories} />
    </section>,
    products: <AudienceProducts />,
    about: <AudienceAbout />,
    visualiser: <section className="journey-visualizer"><WallVisualizer content={c} /></section>,
    network: <section className="network-page aud-network">
      <div className="wrap aud-section"><div className="aud-head">
        <div><p className="eyebrow">{c.ui.audienceNetworkEyebrow}</p><h2>{c.pages.find(p => p.slug === "network")?.title}</h2></div>
        <Pill href="/network">{c.ui.audienceNetworkCta}</Pill>
      </div></div>
      <NetworkMapSection />
    </section>,
    resources: <ResourcesSection />,
    contact: null,
    collections: <section className="home-collections aud-ranges"><HomeRangeShow /></section>,
    technical: <AudienceTechnical />,
    brands: <AudienceBrands />,
    testimonials: <AudienceStories />,
    quiz: <AudienceFinder />,
    metacity: <AudienceProductFeature slug="metacity" />,
    "dealer-enquiry": <section className="wrap aud-section aud-enquiry">
      <div className="aud-head"><div><p className="eyebrow">{role.label}</p><h2>{c.pages.find(page => page.slug === "become-a-dealer")?.title}</h2></div></div>
      <EnquiryForm c={c} type="dealer" />
    </section>,
  };
  const others = c.roles.filter(item => item.id !== role.id);
  return <div className="aud-page">
    {/* The same hero as the Become a dealer, Soffit and product pages: copy and pills on the left, the rounded photo on
        the right, then the stats row. */}
    <div className="company-page about-page aud-top">
      <section className="wrap about-hero">
        <div>
          <p className="eyebrow">{role.label}</p>
          <h1>{original?.title || <>{role.title} {role.accent}</>}</h1>
          <p className="about-intro">{original?.description || role.description}</p>
          {copy.intro.length > 0 && <div className="about-hero-lead"><ClampedText paras={copy.intro} limit={260} /></div>}
          <div className="product-hero-actions">
            <Link className="company-leader-more product-cta" href={role.cta.href}>{role.cta.label}<span className="card-arrow"><CardArrow /></span></Link>
            {role.secondaryCta && <Link className="product-text-link" href={role.secondaryCta.href}>{role.secondaryCta.label}<span aria-hidden="true">→</span></Link>}
          </div>
        </div>
        <Photo src={role.image} alt={role.imageAlt} eager />
      </section>
      <dl className="wrap soffit-facts dealer-facts">{c.home.stats.map(stat => <div key={stat.label}><dt>{stat.value}</dt><dd>{stat.label}</dd></div>)}</dl>
    </div>
    <div className="home-editorial aud-editorial">
      {role.sections.map((section, i) => sections[section] && <div className="audience-section" data-journey-section={section} key={`${section}-${i}`}>{sections[section]}</div>)}
      {!role.sections.includes("brands") && <AudienceBrands />}
      {!role.sections.includes("testimonials") && <AudienceStories />}
      {copy.callback && <section className="wrap aud-callback reveal">
        <div><h2>{copy.callback.title}</h2><p>{copy.callback.text}</p></div>
        <Link className="aud-hero-cta" href="/contact">{copy.callback.title}<span className="card-arrow"><CardArrow /></span></Link>
      </section>}
      <nav className="wrap aud-roles" id="audience-options" aria-label={c.ui.chooseRole}>
        <div className="aud-head"><div><p className="eyebrow">{c.ui.audienceRolesEyebrow}</p><h2>{c.ui.chooseRole}</h2></div></div>
        <div className="aud-roles-grid">{others.map(item => <Link key={item.id} href={`/for/${item.id}`} className="aud-role">
          <img src={item.image} alt="" loading="lazy" />
          <span className="aud-role-text"><strong>{item.label}</strong><small>{item.hint}</small></span>
          <span className="card-arrow"><CardArrow /></span>
        </Link>)}</div>
      </nav>
    </div>
    <ContactSection />
  </div>;
}
/** The home page's four product ranges as a scroll slideshow, each with a stock photo (portal: homeRangeImage1–4). */
function HomeRangeShow() {
  const c = useContent();
  const photos = [1, 2, 3, 4].map(n => c.ui[`homeRangeImage${n}`]);
  const ranges = ["wooden-series", "lamio-series", "metallic-series", "solid-series"]
    .map(id => c.products.find(p => p.slug === id)).filter((p): p is Product => !!p)
    .map((p, i) => ({ slug: p.slug, collection: p.collection, name: p.name, description: p.description, image: photos[i] || p.image, alt: `${p.collection} facade`, swatches: p.finishes.slice(0, 8).map(f => f.hex), uses: p.applications.join(" / ") }));
  if (!ranges.length) return null;
  return <RangeShow title={c.ui.homeRangeTitle} lead={c.ui.homeRangeLead} ranges={ranges} exploreLabel={c.ui.explore} allHref="/collections" allLabel={c.ui.collectionLink} />;
}
function Landing({ exploreHome = false, onExplore }: { exploreHome?: boolean; onExplore: () => void }) {
  const c = useContent();
  const original = useOriginalPage();
  const editorial = original?.route === "" ? original : undefined;
  return (
    <>
      <Hero exploreHome={exploreHome} onExplore={onExplore} />
      <div className="home-discovery" id="home-discovery" hidden={!exploreHome}>
      <ScrollStory />
      {!editorial && <OriginalCopy />}
      {editorial ? (
        <>
          <HomeContent
            page={editorial}
            content={c}
            materials={<HomeRangeShow />}
            projects={<ProjectSection hideHeading />}
            finder={<FeatureSection type="product-finder" />}
            visualizer={<WallVisualizer content={c} />}
          />
          <ResourcesSection />
        </>
      ) : (
        <>
          <ProductSection />
          <ProjectSection />
          <AboutSection />
          <WallVisualizer content={c} />
          <ResourcesSection />
        </>
      )}
      {!editorial && (
        <>
          <Brands />
          <Testimonials />
        </>
      )}
      <ContactSection />
      </div>
    </>
  );
}
function Products({ collections = false, thicknessByProduct = {} }: { collections?: boolean; thicknessByProduct?: Record<string, number[]> }) {
  const c = useContent();
  const [filters, setFilters] = useState(emptyProductFilters);
  const { segment, category, thickness, search } = filters;
  const entries = c.products.map(product => ({ product, thicknesses: thicknessByProduct[product.slug] || [] }));
  const thicknesses = [...new Set(entries.flatMap(entry => entry.thicknesses))].sort((a, b) => a - b);
  const products = filterCatalogue(entries, filters);
  const reset = () => setFilters(emptyProductFilters);
  const filtered = segment !== "all" || category !== "all" || thickness !== "all" || search !== "";
  const page = c.pages.find((p) => p.slug === (collections ? "collections" : "products"))!;
  const categories = ["all", ...new Set(c.products.map((p) => p.category))];
  const grid = useRef<HTMLDivElement>(null);
  useSlideOnChange(grid, categories.indexOf(category));
  const countIn = (value: string) => filterCatalogue(entries, { ...filters, category: value }).length;
  return (
    <div className="products-page catalogue-page">
      <section className="wrap projects-hero">
        <div>
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}{page.accent && <span>{page.accent}</span>}</h1>
        </div>
        <p>{page.description}</p>
      </section>
      <section className="wrap catalogue-list">
        {/* Type tabs (sliding underline, live counts) on the left; use, thickness and search on the right. */}
        <div className="catalogue-bar">
          <div className="projects-tabs catalogue-tabs" role="group" aria-label="Product types">
            {categories.map((s) => <button type="button" key={s} aria-pressed={s === category} onClick={() => setFilters(previous => ({ ...previous, category: s }))}>
              {s === "all" ? c.ui.all : s}<span>{countIn(s)}</span>
            </button>)}
            <TabIndicator watch={category} />
          </div>
        </div>
        <div className="catalogue-controls">
          <div className="catalogue-segment" role="group" aria-label="Project use">
            {["all", "residential", "commercial"].map((s) => <button type="button" key={s} aria-pressed={s === segment} onClick={() => setFilters(previous => ({ ...previous, segment: s }))}>{s === "all" ? c.ui.allUses || c.ui.all : c.ui[s]}</button>)}
          </div>
          <label className="catalogue-select"><span className="sr-only">Panel thickness</span>
            <select value={thickness} onChange={e => setFilters(previous => ({ ...previous, thickness: e.target.value }))}>
              <option value="all">All thicknesses</option>
              {thicknesses.map(value => <option key={value} value={String(value)}>{value} mm</option>)}
            </select>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </label>
          <label className="catalogue-search">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input aria-label={c.ui.search} placeholder={c.ui.search} value={search} onChange={(e) => setFilters(previous => ({ ...previous, search: e.target.value }))} />
          </label>
          <p className="catalogue-count" role="status" aria-live="polite">{products.length} {products.length === 1 ? "result" : "results"}
            {filtered && <button type="button" onClick={reset}>{c.ui.reset}</button>}</p>
        </div>
        <div className="projects-grid catalogue-grid" ref={grid}>
          {products.map((p, i) => {
            const finish = collections ? p.finishes[0] : undefined;
            return <Link className="projects-card product-tile" href={`/products/${p.slug}`} key={p.slug}>
              <span className="projects-card-photo">
                {finish && !finish.image ? <span className="catalogue-swatch" style={{ background: finish.hex }} /> : <img src={finish?.image || p.image} alt={finish?.name || p.imageAlt} loading="lazy" />}
                <span className="catalogue-index">{String(i + 1).padStart(2, "0")}</span>
                <span className="card-arrow"><CardArrow /></span>
              </span>
              <span className="projects-card-text">
                <strong>{p.name}</strong>
                <small>{[finish?.name || p.collection, p.category].filter(Boolean).join(" · ")}</small>
              </span>
            </Link>;
          })}
        </div>
        {products.length === 0 && <div className="catalogue-empty">
          <p>{c.ui.noResults}</p>
          <button type="button" className="finder-back" onClick={reset}>{c.ui.reset}</button>
        </div>}
        <p className="catalogue-note">{c.ui.finishNote}</p>
      </section>
      <VisualizerCard eyebrow={c.ui.planningTools} />
    </div>
  );
}
type SpecTable = { title: string; values: string[]; header: string[]; rows: string[][]; pairs: string[][] };
/** Turn an imported spec table into parts: a title row, single-value rows ("Exterior / Interior"), then either a
 *  header with rows (grades) or label/value pairs (coating). */
function readSpecTable(rows: string[][]): SpecTable {
  const t: SpecTable = { title: "", values: [], header: [], rows: [], pairs: [] };
  let i = 0;
  if (rows[0]?.length === 1) t.title = rows[i++][0];
  while (rows[i]?.length === 1) t.values.push(rows[i++][0]);
  if (rows[i] && rows[i].length > 2) { t.header = rows[i++]; t.rows = rows.slice(i).filter(r => r.length === t.header.length); }
  else t.pairs = rows.slice(i).filter(r => r.length === 2);
  return t;
}
const APPLICATION_LINKS: Record<string, string> = { "exterior facades": "/exterior-facade", "interior features": "/interior-design", "commercial spaces": "/projects", "signage": "/brand-identity", "brand identity": "/brand-identity" };
function MetacityDetail({ product }: { product: Product }) {
  const { ui } = useContent();
  const original = useOriginalPage();
  const copy = (id: string) => original?.blocks.find(block => block.id === id)?.text;
  const images = "/metacity/assets/images";
  const sampleHref = "/samples?product=metacity";
  const supportHref = "/contact?product=metacity";
  const profiles = [
    { name: copy("original-0046") || "90° Axis", description: copy("original-0047") || "Bendable louvres for continuous corners and changes in direction.", image: "header-img-2.png", alt: "Dark louvres wrapping around the corner of a two-storey building", tags: ["Corners & curves", "Continuous lines", "Feature facades"] },
    { name: copy("original-0048") || "Linear", description: copy("original-0049") || "Straight louvres for regular spacing and clean facade lines.", image: "header-img-1.png", alt: "Straight vertical louvres across a timber-toned facade", tags: ["Straight runs", "Even spacing", "Screens & elevations"] },
  ];

  const specs = [
    { value: "90° bend", text: "Axis louvres turn corners for continuous facade lines." },
    { value: "18 mm & 24 mm", text: "Panel sizes listed for the Metacity system." },
    { value: "Roller coating", text: "Corrosion-resistant finish with a 12-year warranty. Ask the team for terms and available shades." },
  ];
  // Built from the same parts as the other product pages: About-style hero, open cards, hairlines, outline buttons.
  return <div className="product-template product-page metacity-page">
    <section className="wrap about-hero product-hero">
      <div>
        <p className="eyebrow"><Link href="/products">{ui.productsCrumb}</Link> / {product.category} / {product.collection}</p>
        <h1>{product.name}</h1>
        <p className="about-intro">{copy("original-0025") || "Hybrid architectural louvres for continuous corners and crisp, linear facades."}</p>
        <div className="product-hero-actions">
          <Link className="company-leader-more product-cta" href={sampleHref}>{ui.sample}<span className="card-arrow"><CardArrow /></span></Link>
          <Link className="product-text-link" href={supportHref}>{ui.technical}<span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <Photo src={`${images}/header/header-img.png`} alt="Contemporary facade with vertical louvres and a glass balcony" eager />
    </section>

    <section className="wrap product-block" id="metacity-profiles">
      <div className="product-block-head"><h2>Two louvre profiles</h2><p>Choose the profile by the line you want the facade to follow.</p></div>
      <div className="metacity-profiles">
        {profiles.map((profile, i) => <article key={profile.image}>
          <div className="metacity-profile-photo">
            <img src={`${images}/header/${profile.image}`} alt={profile.alt} loading="lazy" />
            {/* A small plan drawing of the louvre: one bending round a corner, one running straight. */}
            <span className="metacity-profile-plan" aria-hidden="true">
              {i === 0
                ? <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M10 40V18a8 8 0 0 1 8-8h20" /><path d="M18 40V24a6 6 0 0 1 6-6h14" opacity=".45" /></svg>
                : <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 8v32M20 8v32M28 8v32M36 8v32" /></svg>}
            </span>
          </div>
          <div className="metacity-profile-text">
            <span className="metacity-profile-number">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3>{profile.name}</h3>
              <p>{profile.description}</p>
              <ul>{profile.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
            </div>
          </div>
        </article>)}
      </div>
    </section>

    <section className="wrap product-block">
      <div className="product-block-head"><h2>Material &amp; installation</h2><Link className="product-text-link" href={supportHref}>{ui.technical}<span aria-hidden="true">→</span></Link></div>
      <dl className="metacity-specs">
        {specs.map(spec => <div key={spec.value}><dt>{spec.value}</dt><dd>{spec.text}</dd></div>)}
      </dl>
    </section>

    <section className="wrap product-block metacity-sample">
      <div className="metacity-sample-photo"><img src={`${images}/our-product/metacity-box-group-mockup.png`} alt="Metacity sample kit with a louvre sample and printed catalogue" loading="lazy" /></div>
      <div>
        <h2>See the profile in person</h2>
        <p>Request a Metacity sample kit to review the profile and surface finish. The kit includes a louvre sample and catalogue.</p>
        <div className="product-hero-actions">
          <Link className="company-leader-more product-cta" href={sampleHref}>{ui.sample}<span className="card-arrow"><CardArrow /></span></Link>
          <a className="product-text-link" href="mailto:care@metacitydecor.com">Email Metacity<span aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>
    <RelatedRanges slugs={product.related} />
    <ContactSection />
  </div>;
}
/** The site's FAQ list: one question open at a time, the answer sliding open (city pages, Soffit panels). */
function FaqList({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  return <div className="faq-list">{items.map((f, i) => <div className="city-faq-item" key={f.q} data-open={open === i || undefined}>
    <h3><button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>{f.q}<span aria-hidden="true" /></button></h3>
    <div className="city-faq-answer" id={`${id}-${i}`} role="region" aria-hidden={open !== i}><div><p>{f.a}</p></div></div>
  </div>)}</div>;
}
/** Soffit panels: the long imported page laid out in the product-page style. Sections are bound to the imported
 *  block IDs (as the homepage and Metacity are), so wording edits in the portal still show up in place. */
function SoffitDetail({ product }: { product: Product }) {
  const c = useContent();
  const ui = c.ui;
  const original = useOriginalPage();
  const blocks = original?.blocks || [];
  const at = (id: string) => blocks.findIndex(b => b.id === id);
  const text = (id: string) => blocks[at(id)]?.text || "";
  const range = (from: string, to: string) => { const i = at(from), j = at(to); return i >= 0 && j >= i ? blocks.slice(i, j + 1) : []; };
  // Heading + paragraph pairs inside a range.
  const pairs = (from: string, to: string) => range(from, to).reduce<{ title: string; text: string }[]>((list, b) => {
    if (b.type === "heading") list.push({ title: b.text, text: "" });
    else if (b.type === "paragraph" && list.length && !list[list.length - 1].text) list[list.length - 1].text = b.text;
    return list;
  }, []);
  const facts = range("original-0005", "original-0007").map(b => b.text.match(/^(\S+(?:\s+Yrs)?)\s+(.+)$/)).filter((m): m is RegExpMatchArray => !!m).map(m => ({ value: m[1], label: m[2] }));
  const reasons = blocks[at("original-0011")]?.items || [];
  const approach = pairs("original-0015", "original-0022");
  const features = pairs("original-0054", "original-0069");
  const steps = pairs("original-0074", "original-0084");
  const faqs = pairs("original-0092", "original-0115");
  const table = blocks.find(b => b.type === "table");
  const spec = table ? readSpecTable(table.rows) : undefined;
  const [finish, setFinish] = useState(0);
  const label = (name = "") => { const m = name.match(/^([A-Z]{2}-\d+)\s+(.+)$/); return m ? { code: m[1], name: m[2] } : { code: "", name }; };
  const noteFor = (name: string) => { const i = blocks.findIndex(b => b.type === "paragraph" && b.text.trim().toLowerCase() === name.toLowerCase()); return i >= 0 ? blocks[i + 1]?.text : ""; };
  const current = product.finishes[finish];
  const currentLabel = label(current?.name);
  const sampleHref = `/samples?product=${product.slug}`, supportHref = `/contact?product=${product.slug}`;
  const check = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>;
  return <div className="product-template product-page soffit-page">
    <section className="wrap about-hero product-hero">
      <div>
        <p className="eyebrow"><Link href="/products">{ui.productsCrumb}</Link> / {product.category} / {product.collection}</p>
        <h1>{product.name}</h1>
        <p className="about-intro">{original?.description || product.description}</p>
        <div className="product-hero-actions">
          <Link className="company-leader-more product-cta" href={sampleHref}>{ui.sample}<span className="card-arrow"><CardArrow /></span></Link>
          <Link className="product-text-link" href={supportHref}>{ui.technical}<span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <Photo src={product.image} alt={product.imageAlt} eager />
    </section>
    {facts.length > 0 && <dl className="wrap soffit-facts">{facts.map(f => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}</dl>}

    {reasons.length > 0 && <section className="wrap product-block soffit-split">
      <div><h2>{text("original-0009")}</h2><p>{text("original-0010")}</p></div>
      <ul className="soffit-ticks">{reasons.map(r => <li key={r}><span>{check}</span>{r}</li>)}</ul>
    </section>}

    {approach.length > 0 && <section className="wrap product-block">
      <div className="product-block-head"><h2>{text("original-0013")}</h2><p>{text("original-0014")}</p></div>
      <ol className="soffit-columns">{approach.map((x, i) => <li key={x.title}><span>{String(i + 1).padStart(2, "0")}</span><h3>{x.title}</h3><p>{x.text}</p></li>)}</ol>
    </section>}

    {product.finishes.length > 0 && <section className="wrap product-block" id="product-finishes">
      <div className="product-block-head"><h2>{text("original-0024")}</h2><p>{text("original-0025")}</p></div>
      <div className="finish-explorer">
        <figure className="finish-preview">
          {current?.image ? <img key={current.image} src={current.image} alt={current.name} /> : <span style={{ background: current?.hex }} />}
          <figcaption>{currentLabel.code && <span>{currentLabel.code}</span>}<strong>{currentLabel.name}</strong></figcaption>
          {noteFor(currentLabel.name) && <p className="soffit-finish-note">{noteFor(currentLabel.name)}</p>}
        </figure>
        <div className="finish-grid soffit-finish-grid" role="radiogroup" aria-label={text("original-0024")}>
          {product.finishes.map((f, i) => <button type="button" role="radio" aria-checked={finish === i} key={f.name} onClick={() => setFinish(i)} title={f.name}>
            <span className="finish-thumb">{f.image ? <img src={f.image} alt="" loading="lazy" /> : <span style={{ background: f.hex }} />}</span>
            <small>{label(f.name).code}</small>
            <strong>{label(f.name).name}</strong>
          </button>)}
        </div>
      </div>
    </section>}

    {spec && spec.rows.length > 0 && <section className="wrap product-block" id="product-specs">
      <div className="product-block-head"><h2>{text("original-0048")}</h2><p>{text("original-0049")}</p></div>
      {/* Availability: a tick for each length and trim a finish comes in. */}
      <div className="soffit-availability" style={{ "--cols": spec.header.length - 2 } as CSSProperties}>
        <div className="soffit-availability-head"><span>{spec.header[1]}</span>{spec.header.slice(2).map(h => <span key={h}>{h.replace(/\s*(\d+\s*MM)$/i, "\n$1")}</span>)}</div>
        {spec.rows.map(r => <div className="soffit-availability-row" key={r[0]}>
          <span><small>{r[0]}</small><strong>{r[1]}</strong></span>
          {r.slice(2).map((v, i) => <span key={i} data-label={spec.header[i + 2]} className={/✓|yes/i.test(v) ? "is-yes" : ""}>{/✓|yes/i.test(v) ? check : v || "–"}</span>)}
        </div>)}
      </div>
    </section>}

    {features.length > 0 && <section className="wrap product-block">
      <div className="product-block-head"><h2>{text("original-0052")}</h2><p>{text("original-0053")}</p></div>
      <ul className="soffit-features">{features.map(x => <li key={x.title}><h3>{x.title}</h3><p>{x.text}</p></li>)}</ul>
    </section>}

    {steps.length > 0 && <section className="wrap product-block">
      <div className="product-block-head"><h2>{text("original-0071")}</h2><p>{text("original-0072")}</p></div>
      <ol className="soffit-steps">{steps.map((x, i) => <li key={x.title}><span>{String(i + 1).padStart(2, "0")}</span><h3>{x.title}</h3><p>{x.text}</p></li>)}</ol>
    </section>}

    {faqs.length > 0 && <section className="wrap product-block soffit-split soffit-faq">
      <div><h2>{text("original-0090")}</h2><p>{text("original-0091")}</p></div>
      <FaqList items={faqs.map(x => ({ q: x.title, a: x.text }))} />
    </section>}

    <section className="wrap product-block soffit-cta">
      <div><h2>{text("original-0086")}</h2><p>{text("original-0087")}</p><p>{text("original-0088")}</p></div>
      <div className="product-hero-actions">
        <Link className="company-leader-more product-cta" href={sampleHref}>{ui.sample}<span className="card-arrow"><CardArrow /></span></Link>
        <Link className="product-text-link" href={supportHref}>{ui.technical}<span aria-hidden="true">→</span></Link>
      </div>
    </section>
    <ContactSection />
  </div>;
}
/** Ranges linked from a product page ("Related ranges"), in the numbered hairline list of the applications. */
function RelatedRanges({ slugs }: { slugs?: string[] }) {
  const c = useContent();
  const ranges = (slugs || []).map(slug => c.products.find(p => p.slug === slug)).filter((p): p is Product => !!p);
  if (!ranges.length) return null;
  return <section className="wrap product-block product-applications product-related">
    <h2>{c.ui.relatedRanges || "Related ranges"}</h2>
    <ol>{ranges.map((p, i) => <li key={p.slug}><Link href={canonicalPath(`products/${p.slug}`)}><span>{String(i + 1).padStart(2, "0")}</span><strong>{p.name}</strong><span className="card-arrow"><CardArrow /></span></Link></li>)}</ol>
  </section>;
}
/** A louver profile in section, drawn to scale from its published dimensions (thin navy lines, red dimensions). */
function ProfileDrawing({ kind, details, title }: { kind: "rib" | "pyramid" | "fin"; details: { label: string; value: string }[]; title: string }) {
  const num = (re: RegExp, fallback: number) => { const d = details.find(x => re.test(x.label)); const m = d?.value.match(/\d+(?:\.\d+)?/); return m ? Number(m[0]) : fallback; };
  const dim = (x1: number, y1: number, x2: number, y2: number, label: string, side: "above" | "below" | "right" = "above") => {
    const vertical = x1 === x2;
    const tx = vertical ? x1 + 4 : (x1 + x2) / 2, ty = vertical ? (y1 + y2) / 2 : side === "below" ? y1 + 3 : y1 - 3;
    return <g className="profile-dim" key={`${x1}-${y1}-${label}`}>
      <path d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path d={vertical ? `M${x1 - 2} ${y1}h4M${x2 - 2} ${y2}h4` : `M${x1} ${y1 - 2}v4M${x2} ${y2 - 2}v4`} />
      <text x={tx} y={ty} textAnchor={vertical ? "start" : "middle"} dominantBaseline={vertical ? "central" : side === "below" ? "hanging" : "auto"}>{label}</text>
    </g>;
  };
  let body: ReactNode, w: number, h: number;
  if (kind === "fin") {
    const [a, b] = (details.find(x => /section/i.test(x.label))?.value.match(/\d+/g) || ["75", "38"]).map(Number);
    w = a + 48; h = b + 38;
    body = <>
      <rect className="profile-line" x={14} y={14} width={a} height={b} rx={1.5} />
      <rect className="profile-line profile-inner" x={17} y={17} width={a - 6} height={b - 6} rx={1} />
      {dim(14, b + 22, 14 + a, b + 22, `${a}`, "below")}
      {dim(a + 22, 14, a + 22, 14 + b, `${b}`)}
    </>;
  } else if (kind === "pyramid") {
    const side = num(/side/i, 30), gap = num(/gap|flat/i, 30), peak = num(/peak|height/i, 25);
    const base = Math.round(2 * Math.sqrt(Math.max(side * side - peak * peak, 1)) * 10) / 10;
    const y0 = 14 + peak, x0 = 10, n = 2;
    let d = `M${x0} ${y0}h${gap / 2}`;
    for (let i = 0; i < n; i++) d += `l${base / 2} ${-peak}l${base / 2} ${peak}h${i === n - 1 ? gap / 2 : gap}`;
    const total = n * base + n * gap;
    w = total + 42; h = peak + 38;
    const p1 = x0 + gap / 2;
    body = <>
      <path className="profile-line" d={d} />
      <path className="profile-line profile-inner" d={`M${x0} ${y0 + 4}H${x0 + total}`} />
      {dim(p1 + base + 0.5, y0 + 12, p1 + base + gap - 0.5, y0 + 12, `${gap}`, "below")}
      {dim(x0 + total + 8, y0 - peak, x0 + total + 8, y0, `${peak}`)}
      <text className="profile-dim-text" x={p1 + base / 4 - 3} y={y0 - peak / 2 - 2} textAnchor="end">{side}</text>
    </>;
  } else {
    const rib = num(/rib/i, 32), gap = num(/gap/i, 24), depth = num(/depth/i, 30), n = 2, x0 = 10, y0 = 14;
    const lip = 6, valley = 6;
    let d = `M${x0} ${y0 + depth}v${-lip}`;
    for (let i = 0; i < n; i++) d += `H${x0 + i * (rib + gap) + 4}V${y0}h${rib}V${y0 + depth - valley}h${gap - 4}`;
    d += `V${y0 + depth}`;
    const total = n * (rib + gap);
    w = total + 40; h = depth + 38;
    const inner = Array.from({ length: n }, (_, i) => `M${x0 + i * (rib + gap) + 7} ${y0 + depth - valley}V${y0 + 3}h${rib - 6}V${y0 + depth - valley}`).join("");
    body = <>
      <path className="profile-line" d={d} />
      <path className="profile-line profile-inner" d={inner} />
      <path className="profile-line" d={`M${x0} ${y0 + depth}H${x0 + total}`} />
      {dim(x0 + 4, y0 - 5, x0 + 4 + rib, y0 - 5, `${rib}`)}
      {dim(x0 + 4 + rib, y0 + depth + 8, x0 + rib + gap + 4, y0 + depth + 8, `${gap}`, "below")}
      {dim(x0 + total + 8, y0, x0 + total + 8, y0 + depth, `${depth}`)}
    </>;
  }
  return <svg className="profile-drawing" viewBox={`0 0 ${w} ${h}`} style={{ "--profile-text": `${Math.max(6, w / 22)}px` } as CSSProperties} role="img" aria-label={`${title} section drawing, dimensions in millimetres`}>{body}</svg>;
}
/** Owner-made ranges with catalogue sections: every section comes from the product's
 *  editable fields in the portal and shows only when filled in. Built from the existing product-page parts. */
function CatalogueDetail({ p }: { p: Product }) {
  const c = useContent();
  const u = c.ui;
  const [design, setDesign] = useState(0);
  const sampleHref = `/samples?product=${encodeURIComponent(p.slug)}`, supportHref = `/contact?product=${encodeURIComponent(p.slug)}`;
  const check = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>;
  const paras = (text = "") => text.split(/\n{2,}/).filter(Boolean).map(t => <p key={t}>{t}</p>);
  const head = (s: { title: string; text?: string }) => <div className="product-block-head"><h2>{s.title}</h2>{s.text && <p>{s.text}</p>}</div>;
  const designs = p.designs?.items || [];
  const current = designs[design];
  const cols = (n: number) => ({ "--cols": n % 3 === 0 || n > 4 ? 3 : Math.min(n, 4) } as CSSProperties);
  return <div className="product-template product-page soffit-page metacity-page catalogue-page">
    <section className="wrap about-hero product-hero">
      <div>
        <p className="eyebrow"><Link href="/products">{u.productsCrumb}</Link> / {p.category} / {p.collection}</p>
        <h1>{p.name}</h1>
        {p.tagline && <p className="catalogue-tagline">{p.tagline}</p>}
        <p className="about-intro">{p.description}</p>
        <div className="product-hero-actions">
          <Link className="company-leader-more product-cta" href={sampleHref}>{u.sample}<span className="card-arrow"><CardArrow /></span></Link>
          <Link className="product-text-link" href={supportHref}>{u.technical}<span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <Photo src={p.image} alt={p.imageAlt} eager />
    </section>
    {!!p.facts?.length && <dl className="wrap soffit-facts">{p.facts.map(f => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}</dl>}

    {p.story?.map(s => s.image
      ? <section className="wrap product-block metacity-sample catalogue-story" key={s.title}>
        <div className="metacity-sample-photo"><img src={s.image} alt={s.imageAlt} loading="lazy" /></div>
        <div><h2>{s.title}</h2>{paras(s.text)}</div>
      </section>
      : <section className="wrap product-block soffit-split catalogue-story" key={s.title}>
        <div><h2>{s.title}</h2></div>
        <div className="catalogue-copy">{paras(s.text)}</div>
      </section>)}

    {!!p.features?.items.length && <section className="wrap product-block">
      {head(p.features)}
      <ul className="soffit-features catalogue-grid" style={cols(p.features.items.length)}>{p.features.items.map(x => <li key={x.title}><h3>{x.title}</h3><p>{x.text}</p></li>)}</ul>
    </section>}

    {p.designs && designs.length > 0 && <section className="wrap product-block" id="product-designs">
        {head(p.designs)}
        <div className="finish-explorer catalogue-designs">
          <figure className="finish-preview">
            {current?.image ? <img key={current.image} src={current.image} alt={current.imageAlt} /> : <span />}
            <figcaption>{current?.code && <span>{current.code}</span>}<strong>{current?.name}</strong></figcaption>
            {current && current.details.length > 0 && <dl className="spec-pairs">{current.details.map(x => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
          </figure>
          <div>
            <div className="finish-grid soffit-finish-grid" role="radiogroup" aria-label={p.designs.title}>
              {designs.map((d, i) => <button type="button" role="radio" aria-checked={design === i} key={d.code || d.name} onClick={() => setDesign(i)} title={`${d.code} ${d.name}`}>
                <span className="finish-thumb">{d.image ? <img src={d.image} alt="" loading="lazy" /> : <span />}</span>
                <small>{d.code}</small>
                <strong>{d.name}</strong>
              </button>)}
            </div>
            {current?.facadeImage && <figure className="catalogue-render">
              <img key={current.facadeImage} src={current.facadeImage} alt={current.facadeImageAlt} loading="lazy" />
              <figcaption>{current.code} {current.name} on a facade · illustrative render</figcaption>
            </figure>}
          </div>
        </div>
      </section>}

    {p.specs.length > 0 && <section className="wrap product-block product-specs-block" id="product-specs">
      <h2>{u.productSpecs}</h2>
      <div className="spec-card"><dl className="spec-pairs catalogue-spec-pairs">{p.specs.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl></div>
    </section>}

    {!!p.availability?.items.length && <section className="wrap product-block" id="product-colours">
      {head(p.availability)}
      <ol className="catalogue-series">{p.availability.items.map(s => <li key={s.title}>
        {s.href ? <Link href={s.href}><strong>{s.title}</strong><span className="card-arrow"><CardArrow /></span></Link> : <div><strong>{s.title}</strong></div>}
        <p>{s.items.map((x, i) => <span key={x}>{i > 0 && " · "}<span className="catalogue-code">{x}</span></span>)}</p>
      </li>)}</ol>
    </section>}

    {!!p.systems?.items.length && <section className="wrap product-block">
      {head(p.systems)}
      <div className="catalogue-systems">{p.systems.items.map(s => <div key={s.title}>
        <h3>{s.title}</h3>
        {s.text && <p>{s.text}</p>}
        {s.items.length > 0 && <ul className="soffit-ticks">{s.items.map(x => <li key={x}><span>{check}</span>{x}</li>)}</ul>}
      </div>)}</div>
    </section>}

    {!!p.uses?.items.length && <section className="wrap product-block" id="product-applications">
      {head(p.uses)}
      <ol className="soffit-columns catalogue-grid catalogue-uses" style={cols(p.uses.items.length)}>{p.uses.items.map((g, i) => <li key={g.title}>
        <span>{String(i + 1).padStart(2, "0")}</span>
        <h3>{g.href ? <Link href={g.href}>{g.title}</Link> : g.title}</h3>
        {g.text && <p>{g.text}</p>}
        {g.items.length > 0 && <ul>{g.items.map(x => <li key={x}>{x}</li>)}</ul>}
      </li>)}</ol>
    </section>}

    {!!p.gallery?.items.length && <section className="wrap product-block" id="product-gallery">
      {head(p.gallery)}
      <div className="catalogue-gallery">{p.gallery.items.map(g => <figure key={g.image}>
        <img src={g.image} alt={g.imageAlt} loading="lazy" />
        {g.label && <figcaption>{g.label}</figcaption>}
      </figure>)}</div>
    </section>}

    {p.visualiser && <section className="wrap product-block" id="third-eye-view">
      {head(p.visualiser)}
      <div className="metacity-sample catalogue-visualiser">
        <div className="metacity-sample-photo"><Photo src={p.visualiser.image} alt={p.visualiser.imageAlt} /></div>
        <div>
          {p.visualiser.steps.length > 0 && <ol className="catalogue-steps">{p.visualiser.steps.map((s, i) => <li key={s.title}><span>{String(i + 1).padStart(2, "0")}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol>}
          {p.visualiser.note && <p className="catalogue-note" role="note">{p.visualiser.note}</p>}
          <div className="product-hero-actions">
            <Link className="company-leader-more product-cta" href="/third-eye-view">Third Eye View<span className="card-arrow"><CardArrow /></span></Link>
            <Link className="product-text-link" href="/visualizer">{u.visualizerPromoCta || "Try the visualizer"}<span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </section>}

    <RelatedRanges slugs={p.related} />

    <section className="wrap product-block soffit-cta">
      <div><h2>{p.cta?.title || u.sample}</h2>{p.cta?.text && <p>{p.cta.text}</p>}</div>
      <div className="product-hero-actions">
        <Link className="company-leader-more product-cta" href={sampleHref}>{u.sample}<span className="card-arrow"><CardArrow /></span></Link>
        <Link className="product-text-link" href={supportHref}>{u.technical}<span aria-hidden="true">→</span></Link>
      </div>
    </section>
    <ContactSection />
  </div>;
}
/** Line icons for catalogue features and uses, picked by the words in the owner's own titles. */
const LOUVER_ICONS: [RegExp, string][] = [
  [/weather|climate|uv/i, "M7 14a4 4 0 0 1 .6-8A5.5 5.5 0 0 1 18 7.6a3.3 3.3 0 0 1-.6 6.4M8 18l-1 2.5M12.5 16l-1.5 4M17 18l-1 2.5"],
  [/termite|moisture/i, "M12 3 5 5.5V11c0 4.6 3 8 7 10 4-2 7-5.4 7-10V5.5ZM12 8.5s-2.6 2.9-2.6 4.6a2.6 2.6 0 0 0 5.2 0c0-1.7-2.6-4.6-2.6-4.6Z"],
  [/maintenance/i, "M5 4h11v5H5zM16 6.5h3V12h-8v3M9.8 15h2.4v5.5H9.8zM3 21 21 3"],
  [/install/i, "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"],
  [/quality|uniform/i, "M18 9a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM9.5 9l1.8 1.8 3.3-3.3M8.5 14 7 21.5l5-2.8 5 2.8-1.5-7.5"],
  [/shade|colou?r|finish/i, "M4 3.5h5.5v13.7a2.75 2.75 0 0 1-5.5 0ZM9.5 8.2l3.8-3.8 3.9 3.9-9 9.2M14.5 11h5.9v8.9H6.8M6.7 17.2h.1"],
  [/high-?rise|tower/i, "M7 21V3h10v18M4 21h16M10 6.5h1M13 6.5h1M10 10h1M13 10h1M10 13.5h1M13 13.5h1M10.5 21v-4h3v4"],
  [/balcony/i, "M6 13V8a6 6 0 0 1 12 0v5M12 2v11M3 13h18M4.5 13v8M8.2 13v8M12 13v8M15.8 13v8M19.5 13v8M3 21h18"],
  [/wall|gate/i, "M3 21V6h4v15M17 21V6h4v15M7 9h10M7 18h10M10.3 9v9M13.7 9v9M2 21h20"],
  [/window|sun/i, "M5 3.5h14v15H5zM12 3.5v15M5 11h14M3.5 21h17"],
  [/lift|lobby/i, "M4 3h16v18H4zM7 21V8h10v13M12 8v13M10.5 5.5h3"],
  [/\bliving|\broom/i, "M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2.5h10V13a2 2 0 0 1 4 0v6H3zM5.5 19v2M18.5 19v2"],
  [/office/i, "M4 21V6l8-3v18M12 8h8v13M2.5 21h19M7 9.5h2M7 13h2M7 16.5h2M15 12h2M15 16h2"],
  [/store|shop|showroom/i, "M4 11v10h16V11M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM9.5 21v-6h5v6"],
  [/pergola|canop/i, "M2.5 9 12 4l9.5 5ZM5 9v12M19 9v12M5 12.5h14M2.5 21h19"],
  [/stair/i, "M3 20.5h4.5V16H12v-4.5h4.5V7H21M3 14 14.5 3.5"],
  [/cladding/i, "M4 3.5h16v17H4zM4 12h16M12 3.5v17M4 3.5 12 12l8-8.5M4 20.5 12 12l8 8.5"],
  [/building element|canopy|parapet/i, "M3 4h18v3.5H3zM5 7.5V10h14V7.5M7 10v10.5M10 10v10.5M14 10v10.5M17 10v10.5M4 20.5h16"],
  [/entrance|frontage/i, "M3 21h18M5 21V4h14v17M8.5 21V9h7v12M12 9v12M10.3 15v1.5M13.7 15v1.5M8.5 6.5h7"],
  [/fit-?out|partition/i, "M3 4h18M3 20.5h18M5 4v16.5M13 4v16.5M13 7l6 2v11.5M8 4v3.5M6.5 7.5h3l1 2.5h-5zM16.8 14.5v1.5"],
  [/interior/i, "M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2.5h10V13a2 2 0 0 1 4 0v6H3zM5.5 19v2M18.5 19v2"],
  [/sign|brand/i, "M3 4h18v10H3zM8 14v7M16 14v7M6 21h4M14 21h4M7 11.5l2.3-5 2.3 5M7.8 9.8h3M14.5 7.5h3.5M14.5 10.5h3.5"],
  [/villa|house|home|facade/i, "M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6"],
];
function LouverIcon({ title }: { title: string }) {
  const path = LOUVER_ICONS.find(([re]) => re.test(title))?.[1] || "M5 4v16M9.6 4v16M14.3 4v16M19 4v16M3 20h18";
  return <svg className="louver-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}
/** Louver ranges drawn in section (ACP Louvers), laid out like the client's catalogue: photo sections alternate with
 *  white ones that carry only text, icons or drawings. Same editable product fields as CatalogueDetail; each section
 *  shows only when filled in. */
function LouverDetail({ p }: { p: Product }) {
  const c = useContent();
  const u = c.ui;
  const [allPhotos, setAllPhotos] = useState(false);
  const sampleHref = `/samples?product=${encodeURIComponent(p.slug)}`, supportHref = `/contact?product=${encodeURIComponent(p.slug)}`;
  const head = (s: { title: string; text?: string }) => <div className="product-block-head"><h2>{s.title}</h2>{s.text && <p>{s.text}</p>}</div>;
  const actions = <div className="product-hero-actions">
    <Link className="company-leader-more product-cta" href={sampleHref}>{u.sample}<span className="card-arrow"><CardArrow /></span></Link>
    <Link className="product-text-link" href={supportHref}>{u.technical}<span aria-hidden="true">→</span></Link>
  </div>;
  const designs = p.designs?.items || [];
  const story = p.story?.[0];
  const related = (p.related || []).map(slug => c.products.find(x => x.slug === slug)).filter((x): x is Product => !!x);
  const photos = p.gallery?.items || [];
  const rooms = [...new Set(photos.map(g => g.label))].map(label => ({ label, items: photos.filter(g => g.label === label) }));
  const shown = new Set(rooms.flatMap(r => r.items.slice(0, 2)));
  const more = [...photos.filter(g => !shown.has(g)), ...(story?.image ? [{ image: story.image, imageAlt: story.imageAlt, label: "" }] : [])];
  return <div className="product-template product-page soffit-page metacity-page catalogue-page louver-page">
    <section className="wrap about-hero product-hero louver-hero">
      <div>
        <p className="eyebrow"><Link href="/products">{u.productsCrumb}</Link> / {p.category} / {p.collection}</p>
        <h1>{p.name}</h1>
        {p.tagline && <p className="catalogue-tagline">{p.tagline}</p>}
        <p className="about-intro">{p.description}</p>
        {actions}
      </div>
      <div className="louver-hero-photo"><Photo src={p.image} alt={p.imageAlt} eager /></div>
    </section>

    {(story || !!p.features?.items.length) && <section className="wrap product-block louver-why">
      {story && <div className="louver-story"><h2>{story.title}</h2><div>{story.text.split(/\n{2,}/).filter(Boolean).map(t => <p key={t}>{t}</p>)}</div></div>}
      {!!p.features?.items.length && <ul className="louver-features" aria-label={p.features.title}>{p.features.items.map(x => <li key={x.title}><LouverIcon title={x.title} /><h3>{x.title}</h3><p>{x.text}</p></li>)}</ul>}
    </section>}

    {p.designs && designs.length > 0 && <>
      <section className="wrap product-block" id="product-profiles">
        {head(p.designs)}
        <div className="louver-posters" style={{ "--posters": Math.min(designs.length, 4) } as CSSProperties}>{designs.map(d => <article key={d.name}>
          <div className="louver-poster"><img src={d.image} alt={d.imageAlt} loading="lazy" /><h3>{d.name}{d.code && <small>{d.code}</small>}</h3></div>
          {d.text && <p>{d.text}</p>}
        </article>)}</div>
      </section>
      <section className="wrap product-block" id="product-specs">
        <h2>{u.productSpecs}</h2>
        <div className="louver-drawings" style={{ "--posters": Math.min(designs.length, 4) } as CSSProperties}>{designs.map(d => <div key={d.name}>
          <h3>{d.name}</h3>
          {d.drawing && <ProfileDrawing kind={d.drawing} details={d.details} title={d.name} />}
          <dl>{d.details.map(x => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>
        </div>)}</div>
        {p.specs.length > 0 && <dl className="louver-specs">{p.specs.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>}
      </section>
    </>}

    {p.gallery && photos.length > 0 && <section className="wrap product-block" id="product-gallery">
      {head(p.gallery)}
      <div className="louver-rooms">{rooms.map(r => <div className="louver-room" key={r.label}>
        {r.label && <h3>{r.label}</h3>}
        {r.items.slice(0, 2).map(g => <img key={g.image} src={g.image} alt={g.imageAlt} loading="lazy" />)}
      </div>)}</div>
      {more.length > 0 && <>
        {allPhotos && <div className="louver-more" id="louver-more">{more.map(g => <img key={g.image} src={g.image} alt={g.imageAlt} />)}</div>}
        <button type="button" className="louver-more-button" aria-expanded={allPhotos} onClick={() => setAllPhotos(!allPhotos)}>{allPhotos ? "Show fewer photos" : `View all ${shown.size + more.length} photos`}</button>
      </>}
    </section>}

    {!!p.uses?.items.length && <section className="wrap product-block" id="product-applications">
      {head(p.uses)}
      <div className="louver-uses">{p.uses.items.map(g => <div key={g.title}>
        <h3>{g.href ? <Link href={g.href}>{g.title}</Link> : g.title}</h3>
        {g.text && <p>{g.text}</p>}
        {g.items.length > 0 && <ul>{g.items.map(x => <li key={x}><LouverIcon title={x} />{x}</li>)}</ul>}
      </div>)}</div>
    </section>}

    {p.visualiser && <section className="wrap product-block louver-preview" id="third-eye-view">
      <div>
        <h2>{p.visualiser.title}</h2>
        {p.visualiser.text && <p>{p.visualiser.text}</p>}
        {p.visualiser.steps.length > 0 && <ol className="catalogue-steps">{p.visualiser.steps.map((s, i) => <li key={s.title}><span>{String(i + 1).padStart(2, "0")}</span><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol>}
        <div className="product-hero-actions">
          <Link className="company-leader-more product-cta" href="/third-eye-view">Third Eye View<span className="card-arrow"><CardArrow /></span></Link>
          <Link className="product-text-link" href="/visualizer">{u.visualizerPromoCta || "Try the visualizer"}<span aria-hidden="true">→</span></Link>
        </div>
      </div>
      <figure><img src={p.visualiser.image} alt={p.visualiser.imageAlt} loading="lazy" />{p.visualiser.note && <figcaption>{p.visualiser.note}</figcaption>}</figure>
    </section>}

    <section className="wrap product-block louver-next">
      <div><h2>{p.cta?.title || u.sample}</h2>{p.cta?.text && <p>{p.cta.text}</p>}{actions}</div>
      {related.length > 0 && <div>
        <h3>{u.relatedRanges || "Related ranges"}</h3>
        <ul>{related.map(r => <li key={r.slug}><Link href={canonicalPath(`products/${r.slug}`)}><strong>{r.name}</strong><span className="card-arrow"><CardArrow /></span></Link></li>)}</ul>
      </div>}
    </section>
    <ContactSection />
  </div>;
}
/** Where each part sits in the catalogue's wall section: words in the part's name, the pin's place, and what it points at. */
const FIXING_PARTS: [RegExp, [number, number], [number, number]][] = [
  [/tray/i, [18, 62], [64, 62]],
  [/rivet/i, [18, 156], [138, 201]],
  [/cleat/i, [18, 208], [130, 209]],
  [/screw/i, [18, 262], [154, 223]],
  [/omega|framing/i, [398, 62], [162, 80]],
  [/female/i, [398, 128], [166, 198]],
  [/\bmale/i, [398, 186], [166, 212]],
  [/frame anchor/i, [398, 290], [252, 321]],
  [/bracket/i, [398, 344], [208, 340]],
  [/bolt/i, [398, 398], [164, 349]],
];

/** The catalogue's vertical wall section for the tray and frame systems, with pins numbered like the parts list. */
function FixingDrawing({ title, parts }: { title: string; parts: string[] }) {
  const tray = /tray/i.test(title);
  if (!tray && !/frame/i.test(title)) return null;
  const half = tray ? "305" : "203";
  const pins = parts.flatMap((part, i) => { const at = FIXING_PARTS.find(([words]) => words.test(part)); return at ? [{ n: i + 1, at: at[1], to: at[2] }] : []; });
  return <svg className="fixing-drawing" viewBox="0 0 416 424" role="img" aria-label={`${title}: section through the wall, brackets and panel, with ${half} mm between fixings`}>
    <defs><pattern id={`hatch-${half}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(60)"><path d="M0 0V12" className="fixing-hatch" /></pattern></defs>
    <rect x="236" y="8" width="84" height="408" fill={`url(#hatch-${half})`} />
    <path className="fixing-line" d="M236 8H320V416H236ZM170 8H236M170 416H236M150 8H170V416H150Z" />
    {[57, 329].map(y => <rect className="fixing-metal" key={y} x="170" y={y} width="66" height="36" />)}
    <path className="fixing-panel" d="M60 40H126V384H60Z" />
    <path className="fixing-line" d="M126 40H150V206H126ZM126 212H150V384H126Z" />
    <path className="fixing-metal" d="M150 193H170V204H150ZM150 206H170V218H150Z" />
    <path className="fixing-metal" d="M126 206H150V212H126Z" />
    {[50, 201, 218, 374].map(y => <circle className="fixing-line" key={y} cx="138" cy={y} r="3.5" />)}
    <path className="fixing-screw" d="M148 223H174M148 75H174M148 347H174M230 50H254M230 101H254M230 321H254M230 373H254" />
    <path className="fixing-size" d="M46 40V198M46 220V384M41 40H51M41 198H51M41 220H51M41 384H51" />
    {[112, 318].map(y => <text className="fixing-mm" key={y} transform={`translate(38 ${y}) rotate(-90)`}>{half} mm</text>)}
    {pins.map(({ n, at, to }) => <g key={n}>
      <path className="fixing-lead-halo" d={`M${at} L${to}`} /><path className="fixing-lead" d={`M${at} L${to}`} /><circle className="fixing-dot" cx={to[0]} cy={to[1]} r="3" />
      <circle className="fixing-pin" cx={at[0]} cy={at[1]} r="14" /><text className="fixing-n" x={at[0]} y={at[1] + 6}>{n}</text>
    </g>)}
  </svg>;
}

/** Carved panel ranges with facade renders (Tarash), laid out like the client's catalogue: a navy cover, loose samples
 *  on white, the specification around rings, each design as a sheet beside its building, and the fixing systems as numbered wall sections.
 *  Same editable product fields as CatalogueDetail; each section shows only when filled in. */
function PanelDetail({ p }: { p: Product }) {
  const c = useContent();
  const u = c.ui;
  const [design, setDesign] = useState(0);
  const sampleHref = `/samples?product=${encodeURIComponent(p.slug)}`, supportHref = `/contact?product=${encodeURIComponent(p.slug)}`;
  const head = (s: { title: string; text?: string }) => <div className="product-block-head"><h2>{s.title}</h2>{s.text && <p>{s.text}</p>}</div>;
  const actions = <div className="product-hero-actions">
    <Link className="company-leader-more product-cta" href={sampleHref}>{u.sample}<span className="card-arrow"><CardArrow /></span></Link>
    <Link className="product-text-link" href={supportHref}>{u.technical}<span aria-hidden="true">→</span></Link>
  </div>;
  const paras = (text = "") => text.split(/\n{2,}/).filter(Boolean).map(t => <p key={t}>{t}</p>);
  const designs = p.designs?.items || [];
  const current = designs[design];
  const [core, ...specs] = p.specs;
  const half = Math.ceil(specs.length / 2);
  const specList = (items: typeof specs) => <dl>{items.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>;
  const related = (p.related || []).map(slug => c.products.find(x => x.slug === slug)).filter((x): x is Product => !!x);
  /** The swatch for a shade such as "CT-53 Navy Blue", found by its code among the published finishes. */
  const swatch = (shade: string) => {
    const code = shade.match(/^[A-Z]{2}-\d+/)?.[0];
    if (!code) return null;
    const has = new RegExp(`${code}(?!\\d)`, "i");
    const finishes = c.products.flatMap(x => x.finishes);
    return finishes.find(f => has.test(f.name) || has.test(f.image)) || finishes.find(f => f.name === shade.slice(code.length + 1));
  };
  return <div className="product-template product-page soffit-page metacity-page catalogue-page panel-page">
    <section className="panel-hero">
      <div className="wrap">
        <div>
          <p className="eyebrow"><Link href="/products">{u.productsCrumb}</Link> / {p.category} / {p.collection}</p>
          <h1>{p.name}</h1>
          {p.tagline && <p className="catalogue-tagline">{p.tagline}</p>}
          <p className="about-intro">{p.description}</p>
          {actions}
        </div>
      </div>
      <img className="panel-hero-photo" src={p.image} alt={p.imageAlt} fetchPriority="high" />
    </section>

    {p.story?.map(s => s.image
      ? <section className="wrap product-block panel-samples" key={s.title}>
        <img src={s.image} alt={s.imageAlt} loading="lazy" />
        <div><h2>{s.title}</h2>{paras(s.text)}</div>
      </section>
      : <section className="wrap product-block panel-meaning" key={s.title}><h2>{s.title}</h2><div>{paras(s.text)}</div></section>)}

    {core && <section className="panel-navy" id="product-specs">
      <div className="wrap">
        <h2>{u.productSpecs}</h2>
        <div className="panel-rings">
          {specList(specs.slice(0, half))}
          <div className="panel-ring"><dl><div><dt>{core.label}</dt><dd>{core.value}</dd></div></dl></div>
          {specList(specs.slice(half))}
        </div>
      </div>
    </section>}

    {!!p.features?.items.length && <section className="wrap product-block panel-why">
      {head(p.features)}
      <ol>{p.features.items.map((x, i) => <li key={x.title}><span>{i + 1}</span><h3>{x.title}</h3><p>{x.text}</p></li>)}</ol>
    </section>}

    {p.designs && current && <section className="wrap product-block" id="product-designs">
      {head(p.designs)}
      <div className="panel-picker" role="group" aria-label={p.designs.title}>
        {designs.map((d, i) => <button type="button" aria-pressed={design === i} key={d.code || d.name} onClick={() => setDesign(i)}>
          {d.image ? <img src={d.image} alt="" loading="lazy" /> : <span />}
          <strong>{d.name}</strong><small>{d.code}</small>
        </button>)}
      </div>
      <div className="panel-design" aria-live="polite">
        {current.facadeImage && <figure><img key={current.facadeImage} src={current.facadeImage} alt={current.facadeImageAlt} loading="lazy" /></figure>}
        <div>
          <h3>{current.code && <span>{current.code}</span>} {current.name}</h3>
          {current.text && <p>{current.text}</p>}
          {current.details.length > 0 && <dl>{current.details.map(x => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl>}
          {(current.sheetImage || current.image) && <img className={current.sheetImage ? "panel-sheet" : ""} key={current.sheetImage || current.image} src={current.sheetImage || current.image} alt={current.sheetImage ? `${current.name} sheet, half line drawing and half finished panel, with its dimensions in millimetres` : current.imageAlt} loading="lazy" />}
        </div>
      </div>
    </section>}

    {!!p.availability?.items.length && <section className="wrap product-block" id="product-colours">
      {head(p.availability)}
      <ul className="panel-colours">{p.availability.items.map(s => {
        const image = s.image || s.items.map(swatch).filter(f => f?.image).at(-1)?.image;
        const tile = <>{image ? <img src={image} alt="" loading="lazy" /> : <i />}<strong>{s.title}</strong></>;
        return <li key={s.title}>{s.href ? <Link href={s.href}>{tile}</Link> : tile}</li>;
      })}</ul>
      <details className="panel-shade-list">
        <summary>{u.viewAll} shades</summary>
        <dl>{p.availability.items.map(s => <div key={s.title}><dt>{s.title}</dt><dd>{s.items.join(", ")}</dd></div>)}</dl>
      </details>
    </section>}

    {!!p.systems?.items.length && <section className="wrap product-block panel-systems" id="product-installation">
      {head(p.systems)}
      <div>{p.systems.items.map(s => {
        const uses = designs.filter(d => d.image && d.details.some(x => x.value.toLowerCase() === s.title.toLowerCase()));
        return <article key={s.title}>
          <h3>{s.title}</h3>
          {s.text && <p>{s.text}</p>}
          <div className="panel-system">
            <FixingDrawing title={s.title} parts={s.items} />
            {s.items.length > 0 && <ol>{s.items.map(x => <li key={x}>{x}</li>)}</ol>}
          </div>
          {uses.length > 0 && <ul className="panel-system-designs" aria-label={`${s.title}: ${p.designs?.title}`}>{uses.map(d => <li key={d.name}><img src={d.image} alt="" loading="lazy" />{d.name}</li>)}</ul>}
        </article>;
      })}</div>
    </section>}

    {!!p.uses?.items.length && <section className="wrap product-block" id="product-applications">
      <div className={p.uses.image ? "panel-where" : undefined}>
      {p.uses.image && <img src={p.uses.image} alt={p.uses.imageAlt || ""} loading="lazy" />}
      <div>
      {head(p.uses)}
      <ul className="panel-uses">{p.uses.items.map(g => <li key={g.title}>
        <LouverIcon title={g.title} />
        <h3>{g.href ? <Link href={g.href}>{g.title}</Link> : g.title}</h3>
        <p>{[g.text, g.items.join(", ")].filter(Boolean).join(" ")}</p>
      </li>)}</ul>
      </div>
      </div>
    </section>}

    {!!p.gallery?.items.length && <section className="wrap product-block" id="product-gallery">
      {head(p.gallery)}
      <div className="catalogue-gallery">{p.gallery.items.map(g => <figure key={g.image}><img src={g.image} alt={g.imageAlt} loading="lazy" />{g.label && <figcaption>{g.label}</figcaption>}</figure>)}</div>
    </section>}

    <section className="wrap product-block louver-next">
      <div><h2>{p.cta?.title || u.sample}</h2>{p.cta?.text && <p>{p.cta.text}</p>}{actions}</div>
      {related.length > 0 && <div>
        <h3>{u.relatedRanges || "Related ranges"}</h3>
        <ul>{related.map(r => <li key={r.slug}><Link href={canonicalPath(`products/${r.slug}`)}><strong>{r.name}</strong><span className="card-arrow"><CardArrow /></span></Link></li>)}</ul>
      </div>}
    </section>
    <ContactSection />
  </div>;
}
function ProductDetail({ p }: { p: Product }) {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const [finish, setFinish] = useState(0);
  const blocks = original?.blocks || [];
  const headings = blocks.filter(b => b.type === "heading");
  // The standard series pages (an overview, a finish list and spec tables) get the new layout; long bespoke
  // pages keep rendering their imported copy.
  const standard = !original || headings.length <= 5;
  const firstHeading = blocks.findIndex(b => b.type === "heading");
  const overview = original ? blocks.slice(0, firstHeading < 0 ? undefined : firstHeading).filter(b => b.type === "paragraph").map(b => b.text) : p.body;
  const codes = new Map<string, string>();
  blocks.filter(b => b.type === "list" && b.items.length === 2).forEach(b => {
    const [first, name] = b.items;
    const code = first.toLowerCase().endsWith(name.toLowerCase()) ? first.slice(0, first.length - name.length).trim() : first.trim();
    codes.set(name.trim().toLowerCase(), code.replace(/\s*-\s*/, "-").replace(/^([A-Z]+)\s+(\d)/, "$1-$2"));
  });
  const tables = blocks.filter(b => b.type === "table" && b.rows.length <= 12).map(b => readSpecTable(b.rows));
  const specPairs = !original ? p.specs.map(spec => [spec.label, spec.value]) : [];
  const current = p.finishes[finish];
  // A finish's code comes from the finish list, or from the start of its name ("HPL-81 Misty Grey").
  const finishLabel = (name = "") => {
    const listed = codes.get(name.trim().toLowerCase());
    if (listed) return { code: listed, name };
    const m = name.match(/^([A-Za-z]{2,4})\s*-?\s*(\d{1,4})\s+(.+)$/);
    return m ? { code: `${m[1].toUpperCase()}-${m[2]}`, name: m[3] } : { code: "", name };
  };
  const currentLabel = finishLabel(current?.name);
  return (
    <div className={`product-template product-page${p.finishes.length === 0 ? " without-finishes" : ""}`}>
      <section className="wrap about-hero product-hero">
        <div>
          <p className="eyebrow"><Link href="/products">{u.productsCrumb}</Link> / {p.category} / {p.collection}</p>
          <h1>{original?.title || p.name}</h1>
          <p className="about-intro">{original?.description || p.description}</p>
          <div className="product-hero-actions">
            <Link className="company-leader-more product-cta" href={`/samples?product=${encodeURIComponent(p.slug)}`}>{u.sample}<span className="card-arrow"><CardArrow /></span></Link>
            <Link className="product-text-link" href={`/contact?product=${encodeURIComponent(p.slug)}`}>{u.technical}<span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <Photo src={p.image} alt={p.imageAlt} eager />
      </section>
      {standard ? <>
        {overview.length > 0 && <section className="wrap product-block product-overview-block">
          <h2>{u.productOverview}</h2>
          <div className="product-overview-text"><ClampedText paras={overview} limit={420} /></div>
        </section>}
        {p.finishes.length > 0 && <section className="wrap product-block product-finishes-block" id="product-finishes">
          <div className="product-block-head"><h2>{u.finishes}</h2><p>{(u.productFinishCount || "").replace("{n}", String(p.finishes.length))} · {u.finishNote}</p></div>
          <div className="finish-explorer">
            <figure className="finish-preview">
              {current?.image ? <img key={current.image} src={current.image} alt={current.name} /> : <span style={{ background: current?.hex }} />}
              <figcaption>{currentLabel.code && <span>{currentLabel.code}</span>}<strong>{currentLabel.name}</strong></figcaption>
            </figure>
            <div className="finish-grid" role="radiogroup" aria-label={u.finishes}>
              {p.finishes.map((f, i) => <button type="button" role="radio" aria-checked={finish === i} key={`${f.name}-${i}`} onClick={() => setFinish(i)} title={f.name}>
                <span className="finish-thumb">{f.image ? <img src={f.image} alt="" loading="lazy" /> : <span style={{ background: f.hex }} />}</span>
                <small>{finishLabel(f.name).code || finishLabel(f.name).name}</small>
              </button>)}
            </div>
          </div>
        </section>}
        {(tables.length > 0 || specPairs.length > 0) && <section className="wrap product-block product-specs-block" id="product-specs">
          <h2>{u.productSpecs}</h2>
          <div className="spec-cards">
            {tables.map((t, ti) => <div className="spec-card" key={ti}>
              {t.title && <h3>{t.title}</h3>}
              {t.values.length > 0 && <p className="spec-values">{t.values.map(v => <span key={v}>{v}</span>)}</p>}
              {t.rows.length > 0 && <ul className="spec-grades">{t.rows.map((r, ri) => <li key={`${ri}-${r.join("|")}`}>
                <strong>{r[0]}</strong>
                <dl>{t.header.slice(1).map((h, hi) => <div key={h}><dt>{h}</dt><dd>{r[hi + 1]}</dd></div>)}</dl>
              </li>)}</ul>}
              {t.pairs.length > 0 && <dl className="spec-pairs">{t.pairs.map(([k, v], pi) => <div key={`${pi}-${k}`}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            </div>)}
            {specPairs.length > 0 && <div className="spec-card"><dl className="spec-pairs">{specPairs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>}
          </div>
        </section>}
      </> : <div id="product-overview"><section className="product-overview wrap"><div className="product-overview-copy"><h2>Overview</h2><OriginalCopy groupFinishLists /></div></section></div>}
      {p.applications.length > 0 && <section className="wrap product-block product-applications" id="product-applications">
        <h2>{u.productApplications}</h2>
        <ol>{p.applications.map((a, i) => { const href = APPLICATION_LINKS[a.trim().toLowerCase()]; const inner = <><span>{String(i + 1).padStart(2, "0")}</span><strong>{a}</strong>{href && <span className="card-arrow"><CardArrow /></span>}</>;
          return <li key={a}>{href ? <Link href={href}>{inner}</Link> : <div>{inner}</div>}</li>; })}</ol>
      </section>}
      <RelatedRanges slugs={p.related} />
      <ContactSection />
    </div>
  );
}
/** Project categories in the content vary in case and wording ("Exterior Facade", "Interiors"); group them under
 *  one label each for the filter tabs. */
const projectGroup = (category: string) => {
  const key = category.trim().toLowerCase();
  return key === "interiors" ? "interior design" : key;
};
/** "City · Category", leaving out a location that only repeats the category (some brand projects have no city). */
const projectMeta = (p: { location: string; category: string }) => {
  const group = capitalise(projectGroup(p.category));
  return [p.location.trim().toLowerCase() === group.toLowerCase() ? "" : p.location, group].filter(Boolean).join(" · ");
};
function Projects() {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const page = c.pages.find((p) => p.slug === "projects")!;
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(12);
  const groups = [...new Map(c.projects.map(p => [projectGroup(p.category), capitalise(projectGroup(p.category))])).entries()]
    .map(([key, label]) => ({ key, label, count: c.projects.filter(p => projectGroup(p.category) === key).length }))
    .sort((a, b) => b.count - a.count);
  const tabs = [{ key: "all", label: u.all, count: c.projects.length }, ...groups];
  const list = c.projects.filter(p => filter === "all" || projectGroup(p.category) === filter);
  const grid = useRef<HTMLDivElement>(null);
  useSlideOnChange(grid, tabs.findIndex(t => t.key === filter));
  const heading = original?.blocks.find(b => b.type === "heading")?.text;
  const lead = original?.blocks.find(b => b.type === "paragraph")?.text;
  return (
    <div className="projects-page">
      <section className="wrap projects-hero">
        <div>
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}</h1>
        </div>
        <div>
          {heading && <h2>{heading}</h2>}
          {(lead || page.description) && <p>{lead || page.description}</p>}
        </div>
      </section>
      <section className="wrap projects-list">
        <div className="projects-tabs" role="group" aria-label={u.projectsFilter || page.title}>
          {tabs.map(t => <button type="button" key={t.key} aria-pressed={filter === t.key} onClick={() => { setFilter(t.key); setShown(12); }}>
            {t.label}<span>{t.count}</span>
          </button>)}
          <TabIndicator watch={filter} />
        </div>
        <div className="projects-grid" ref={grid}>
          {list.slice(0, shown).map(p => <Link className="projects-card" href={`/projects/${p.slug}`} key={p.slug}>
            <span className="projects-card-photo">
              <img src={p.image} alt={p.imageAlt} loading="lazy" />
              <span className="card-arrow"><CardArrow /></span>
            </span>
            <span className="projects-card-text">
              <strong>{p.name}</strong>
              <small>{projectMeta(p)}</small>
            </span>
          </Link>)}
        </div>
        {list.length > shown && <div className="projects-more">
          <p>{(u.projectsShowing || "").replace("{shown}", String(Math.min(shown, list.length))).replace("{total}", String(list.length))}</p>
          <button type="button" className="company-leader-more projects-more-button" onClick={() => setShown(n => n + 12)}>{u.projectsLoadMore}<span className="card-arrow"><CardArrow /></span></button>
        </div>}
      </section>
      <ContactSection />
    </div>
  );
}
function ProjectDetail({ p }: { p: SiteContent["projects"][number] }) {
  const c = useContent();
  const u = c.ui;
  const group = projectGroup(p.category);
  // Finish codes are listed in the supplied notes ("…list these finishes: CT-01 Bright Silver CT-213 Royal Teak").
  const finishText = p.description.match(/finishes:\s*(.+?)\.?$/i)?.[1] || "";
  const finishes = finishText.split(/\s+(?=[A-Za-z]{2,3}-\d)/).map(f => f.trim()).filter(Boolean);
  // Internal notes about what was supplied aren't shown to visitors.
  const description = finishes.length || /\bsupplied\b/i.test(p.description) ? "" : p.description;
  const used = p.products.map(id => c.products.find(product => product.slug === id)).filter((product): product is Product => !!product);
  const related = [...c.projects.filter(o => o.slug !== p.slug && projectGroup(o.category) === group), ...c.projects.filter(o => o.slug !== p.slug && projectGroup(o.category) !== group)].slice(0, 3);
  const facts = [
    { label: u.projectLocation, value: p.location.trim().toLowerCase() === group ? "" : p.location },
    { label: u.projectCategory, value: capitalise(group) },
    { label: u.projectCollection, value: used.map(product => product.name).join(", ") },
  ].filter(f => f.value);
  return (
    <div className="project-page">
      <section className="wrap project-hero">
        <p className="eyebrow"><Link href="/projects">{c.pages.find(x => x.slug === "projects")?.title}</Link> / {capitalise(group)}</p>
        <h1>{p.name}</h1>
        {description && <p className="project-lead">{description}</p>}
        <dl className="project-facts">{facts.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      </section>
      <div className="wrap project-photo"><Photo src={p.image} alt={p.imageAlt} eager /></div>
      <section className="wrap project-specs">
        <div>
          <h2>{finishes.length ? u.projectFinishes : u.projectAsk}</h2>
          {finishes.length > 0 ? <ul className="project-finishes">{finishes.map(f => { const [code, ...name] = f.split(/\s+/); return <li key={f}><span>{code.toUpperCase()}</span>{name.join(" ")}</li>; })}</ul>
            : <p>{u.projectSpec}</p>}
        </div>
        <div className="project-cta">
          <p>{u.projectCta}</p>
          <Link className="company-leader-more" href={`/contact?project=${encodeURIComponent(p.slug)}`}>{u.requestSpec}<span className="card-arrow"><CardArrow /></span></Link>
        </div>
      </section>
      {used.length > 0 && <section className="wrap project-products">
        <h2>{u.productsUsed}</h2>
        <div className="project-product-list">{used.map(product => <Link className="project-product" href={`/products/${product.slug}`} key={product.slug}>
          <img src={product.image} alt="" loading="lazy" />
          <span><strong>{product.name}</strong><small>{product.collection}</small></span>
          <span className="card-arrow"><CardArrow /></span>
        </Link>)}</div>
      </section>}
      {related.length > 0 && <section className="wrap project-related">
        <div className="project-related-head"><h2>{u.projectMore}</h2><Link className="project-all" href="/projects">{u.projectAll}<span aria-hidden="true">→</span></Link></div>
        <div className="projects-grid">{related.map(o => <Link className="projects-card" href={`/projects/${o.slug}`} key={o.slug}>
          <span className="projects-card-photo"><img src={o.image} alt={o.imageAlt} loading="lazy" /><span className="card-arrow"><CardArrow /></span></span>
          <span className="projects-card-text"><strong>{o.name}</strong><small>{projectMeta(o)}</small></span>
        </Link>)}</div>
      </section>}
    </div>
  );
}
function Resources() {
  const c = useContent();
  const [filter, setFilter] = useState("all");
  return (
    <div className="resources-page">
      <Intro page={c.pages.find((p) => p.slug === "resources")!} />
      <section className="wrap section no-top">
        <div className="pills">
          {["all", ...new Set(c.resources.map((r) => r.type))].map((s) => (
            <button
              key={s}
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
            >
              {s === "all" ? c.ui.all : s}
            </button>
          ))}
          <TabIndicator watch={filter} />
        </div>
        <div className="resource-grid all-resources">
          {c.resources
            .filter((r) => filter === "all" || filter === r.type)
            .map((r) => (
              <ResourceCard key={r.slug} r={r} reveal={false} />
            ))}
        </div>
      </section>
      <VisualizerCard eyebrow={c.ui.planningTools} />
    </div>
  );
}
function ResourceDetail({ r }: { r: SiteContent["resources"][number] }) {
  const c = useContent();
  const original = useOriginalPage();
  const isRequest = ["catalogue", "magazine", "report"].includes(r.type);
  const isFile = /\.(pdf|zip)(?:[?#]|$)/i.test(r.href);
  const presenceIndex = original?.blocks.findIndex(block => block.type === "heading" && block.text === "Our Presence") ?? -1;
  const presenceEnd = presenceIndex >= 0 ? original!.blocks.findIndex((block, index) => index > presenceIndex && (block.type === "heading" || block.text === "Buying Options")) : -1;
  return (
    <div className="resources-page resource-detail-page">
      <section className="wrap resource-hero">
        <div>
          <nav className="breadcrumb" aria-label={c.ui.resourcesCrumb}><Link href="/resources">{c.ui.resourcesCrumb}</Link><span aria-hidden="true">/</span><span>{r.type}</span></nav>
          <h1>{original?.title || r.title}</h1>
          <p className="resource-description">{original ? original.description : r.description}</p>
          {r.href && (!isRequest || isFile) && <Button href={r.href}>{isFile ? "Download " + r.type : c.ui.source}</Button>}
        </div>
        <Photo src={r.image} alt={r.imageAlt} eager />
      </section>
      {r.type === "magazine" && original && original.media.length > 0 ? <div className="wrap resource-body magazine-body">
        <MagazineSections page={original} />
      </div> : r.type === "catalogue" && original && presenceIndex >= 0 ? <div className="wrap resource-body catalogue-body">
        <CatalogueSections blocks={original.blocks.slice(0, presenceIndex)} />
        <CitiesWeServe title={original.blocks[presenceIndex].text} className="cities-inline" />
      </div> : <div className="wrap original-copy resource-body">
        {original ? presenceIndex >= 0 ? <>
          <OriginalBlocks blocks={original.blocks.slice(0, presenceIndex)} title={r.title} />
          <CitiesWeServe title={original.blocks[presenceIndex].text} className="cities-inline" />
          {presenceEnd >= 0 && <OriginalBlocks blocks={original.blocks.slice(presenceEnd)} title={r.title} />}
        </> : <OriginalBlocks blocks={original.blocks} title={r.title} /> : r.body.map((text, i) => <p key={i}>{text}</p>)}
      </div>}
      {isRequest && !isFile && <section className="wrap section resource-request" id="request"><div><p className="eyebrow">{r.type}</p><h2>Request your copy.</h2><p>Leave your details and the CityBond team will help you with {r.title}.</p></div><EnquiryForm c={c} type="contact" message={`Please send me ${r.title}.`} context={{resource:r.slug,request:r.type}} /></section>}
      {/* Other resources (not this one), as the same compact cards as the Resources page */}
      <section className="wrap resource-more">
        <div className="resource-more-head">
          <h2>{c.ui.resourcesMore}</h2>
          <Link className="resource-more-link" href="/resources">{c.ui.resourcesAll}<CardArrow /></Link>
        </div>
        <div className="resource-grid all-resources">
          {c.resources.filter(item => item.slug !== r.slug).slice(0, 3).map(item => <ResourceCard key={item.slug} r={item} reveal={false} />)}
        </div>
      </section>
    </div>
  );
}
/** True on narrow screens; re-renders when the width crosses the breakpoint. */
function useNarrow(query = "(max-width: 700px)") {
  return useSyncExternalStore(
    notify => { const list = matchMedia(query); list.addEventListener("change", notify); return () => list.removeEventListener("change", notify); },
    () => matchMedia(query).matches,
    () => false,
  );
}
/** Text cut to about four lines, ending in an inline Read more; Show less sits at the end once open.
 *  Opening: the full text appears and the box slides down to fit it, its bottom edge fading in.
 *  Closing: the full text stays while the box slides up to the preview height under a soft fade,
 *  then swaps to the preview (whose lines are the same), so nothing jumps. */
function ClampedText({ paras, limit }: { paras: string[]; limit: number }) {
  const c = useContent();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const previewHeight = useRef(0);
  const opening = useRef(false);
  const busy = useRef(false);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (open && opening.current) {
      opening.current = false;
      el.classList.add("is-moving");
      const slide = el.animate([{ height: `${previewHeight.current}px` }, { height: `${el.offsetHeight}px` }], { duration: 620, easing: "cubic-bezier(.22, 1, .36, 1)" });
      slide.onfinish = slide.oncancel = () => { el.classList.remove("is-moving"); busy.current = false; };
    }
    if (!open) {
      // The preview is in place at the same height: drop the held animation, then fade the edge away.
      el.getAnimations().forEach(a => a.cancel());
      requestAnimationFrame(() => { el.classList.remove("is-moving"); busy.current = false; });
    }
  }, [open]);
  const full = paras.join(" ");
  if (full.length <= limit) return <>{paras.map((t, i) => <p key={i}>{t}</p>)}</>;
  const flip = () => {
    const el = box.current;
    if (!el || busy.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setOpen(o => !o); return; }
    busy.current = true;
    if (!open) { previewHeight.current = el.offsetHeight; opening.current = true; setOpen(true); return; }
    // Keep the card's top in view while it closes.
    const top = el.getBoundingClientRect().top;
    if (top < 100) window.scrollBy({ top: top - 140, behavior: "smooth" });
    el.classList.add("is-moving");
    const slide = el.animate([{ height: `${el.offsetHeight}px` }, { height: `${previewHeight.current}px` }], { duration: 520, easing: "cubic-bezier(.65, 0, .35, 1)", fill: "forwards" });
    slide.onfinish = () => setOpen(false);
  };
  const toggle = (label: string) => <> <button type="button" className="text-toggle" aria-expanded={open} onClick={flip}>{label}</button></>;
  return <div className="clamped-text" ref={box}>
    {open ? paras.map((t, i) => <p key={i}>{t}{i === paras.length - 1 && toggle(c.ui.cityStoryLess)}</p>)
      : <p>{full.slice(0, full.lastIndexOf(" ", limit)).replace(/[\s,;:.]+$/, "")}…{toggle(c.ui.cityStoryMore)}</p>}
  </div>;
}
/** An award photo that shares its row with the others at one height: it grows in proportion to its shape
 *  (read once the image has loaded), up to the row's full height. */
function AwardPhoto({ src, alt }: { src: string; alt: string }) {
  const [ratio, setRatio] = useState(1);
  const img = useRef<HTMLImageElement>(null);
  const measure = useCallback(() => { const el = img.current; if (el?.naturalWidth) setRatio(el.naturalWidth / el.naturalHeight); }, []);
  useEffect(() => { if (img.current?.complete) measure(); }, [measure]);
  return <figure style={{ "--ratio": ratio } as CSSProperties}><img ref={img} src={src} alt={alt} loading="lazy" onLoad={measure} /></figure>;
}
/** Catalogue page copy: the opening section beside its heading, a strip of facts, then each section as a
 *  compact numbered card. Every section shows about four lines with Read more. */
function CatalogueSections({ blocks }: { blocks: OriginalPage["blocks"] }) {
  const c = useContent();
  const u = c.ui;
  // About four lines at each width: phones, tablets (cards full width), desktop (two cards per row).
  const phone = useNarrow("(max-width: 700px)"), tablet = useNarrow("(max-width: 900px)");
  const introLimit = phone ? 175 : 440, cardLimit = phone ? 175 : tablet ? 440 : 320;
  const sections: { title: string; paras: string[] }[] = [];
  for (const b of blocks) {
    if (b.type === "heading") sections.push({ title: b.text, paras: [] });
    else if (b.text.trim() && sections.length) sections[sections.length - 1].paras.push(b.text.trim());
  }
  const [intro, ...rest] = sections;
  const stats = [
    { value: u.catalogueStatTestsValue, label: u.catalogueStatTestsLabel },
    { value: String(c.offices.length), label: u.catalogueStatCitiesLabel },
    { value: u.catalogueStatLabValue, label: u.catalogueStatLabLabel },
  ].filter(s => s.value && s.label && s.value !== "0");
  return <>
    {intro && <section className="catalogue-intro"><h2>{intro.title}</h2><div><ClampedText paras={intro.paras} limit={introLimit} /></div></section>}
    {stats.length > 0 && <dl className="catalogue-stats">{stats.map(s => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}</dl>}
    {rest.length > 0 && <div className="catalogue-cards">{rest.map((s, i) => <section className="catalogue-card" key={s.title}>
      <span className="catalogue-card-number">{String(i + 1).padStart(2, "0")}</span>
      <h3>{s.title}</h3>
      <ClampedText paras={s.paras} limit={cardLimit} />
    </section>)}</div>}
  </>;
}
/** "Download Our Quarterly Magazines" → "Download our quarterly magazines" (acronyms like ACP stay). */
const plainCase = (text: string) => text.replace(/:\s*$/, "").split(" ").map((word, i) => i === 0 || /^\(?[A-Z0-9]{2,}/.test(word) ? word : word.toLowerCase()).join(" ");
/** Split "1. In-depth Exploration of ACP Learn everything…" into numbered points with a title and text.
 *  The title is the Title Case run; the text starts at the first capitalised word followed by an ordinary lowercase word. */
function numberedPoints(text: string) {
  const small = /^(of|for|the|and|a|an|to|in|on|with|at|by|or)$/;
  // Cut only at the next number in sequence, so "for 2024. Learn…" is not read as point 2024.
  const parts: string[] = [];
  let next = Number(text.match(/^(\d+)\./)?.[1] || 1), from = 0;
  for (const m of text.matchAll(/(?:^|\s)(\d+)\.\s/g)) {
    if (Number(m[1]) !== next) continue;
    if (m.index! > from) parts.push(text.slice(from, m.index));
    from = m.index!; next++;
  }
  parts.push(text.slice(from));
  return parts.map(part => part.replace(/^\s*\d+\.\s*/, "").trim()).filter(Boolean).map(part => {
    const words = part.split(" ");
    let k = 1;
    while (k < words.length - 1 && !(/^[A-Z]/.test(words[k]) && /^[a-z]/.test(words[k + 1]) && !small.test(words[k + 1]))) k++;
    return { title: words.slice(0, k).join(" "), text: words.slice(k).join(" "), extras: [] as string[] };
  });
}
/** Magazine page: the issue covers on the left (they stay in view), the numbered "What to expect" points on the right. */
function MagazineSections({ page }: { page: OriginalPage }) {
  const c = useContent();
  const phone = useNarrow("(max-width: 700px)");
  const covers: { title: string; image: string; alt: string; href: string }[] = [];
  const points: ReturnType<typeof numberedPoints> = [];
  let issuesTitle = "", issuesText = "", expectTitle = "";
  for (const b of page.blocks) {
    if (b.text === "Buying Options") break; // the old site's sidebar headings follow; the request form replaces them
    const media = page.media.find(m => m.at === b.id)?.images[0];
    if (b.type === "heading" && media) covers.push({ title: b.text, image: media.image, alt: media.imageAlt, href: b.href || "" });
    else if (b.type === "heading") { if (!issuesTitle) issuesTitle = b.text; else expectTitle = b.text; }
    else if (/^\d+\.\s/.test(b.text)) points.push(...numberedPoints(b.text));
    else if (points.length) points[points.length - 1].extras.push(b.text); // "Homes: …" lines under "Benefits of ACP…"
    else if (!issuesText) issuesText = b.text;
  }
  return <section className="magazine-split">
    <div className="magazine-issues">
      {issuesTitle && <h2>{plainCase(issuesTitle)}</h2>}
      {issuesText && <p className="magazine-sub">{issuesText}</p>}
      <ul className="magazine-covers">{covers.map(cover => <li key={cover.image}>
        <img src={cover.image} alt={cover.alt} loading="lazy" />
        <div><strong>{cover.title}</strong>{cover.href
          ? <a href={cover.href} target="_blank" rel="noopener noreferrer">{c.ui.magazineReadIssue}</a>
          : <a href="#request">{c.ui.magazineRequestIssue}</a>}</div>
      </li>)}</ul>
    </div>
    <div className="magazine-points">
      {expectTitle && <h2>{plainCase(expectTitle)}</h2>}
      <ol>{points.map((point, i) => <li key={point.title}>
        <span className="magazine-number">{String(i + 1).padStart(2, "0")}</span>
        <div>
          <h3>{point.title}</h3>
          <ClampedText paras={[point.text]} limit={phone ? 175 : 440} />
          {point.extras.length > 0 && <ul className="magazine-extras">{point.extras.map(extra => {
            const [label, ...rest] = extra.split(":");
            return <li key={extra}>{rest.length ? <><strong>{label}:</strong>{rest.join(":")}</> : extra}</li>;
          })}</ul>}
        </div>
      </li>)}</ol>
    </div>
  </section>;
}
/** "Cities we serve": every CityBond city with its state-map icon, linking to the city page. Used on the
 * Network, Contact and Catalogue pages. Icons come from the Network page's restored "Our Presence" list. */
function CitiesWeServe({ title, onSelect, className = "" }: { title?: string; onSelect?: (city: string) => void; className?: string }) {
  const c = useContent();
  const current = useOriginalPage();
  const network = current?.route === "network" ? current : c.originalPages.find(p => p.route === "network");
  const cityLinks = c.site.nav.flatMap(item => item.children || []);
  const cityHref = (city: string) => cityLinks.find(item => item.label.toLowerCase() === city.toLowerCase() || item.href.replace(/^\/+|\/+$/g, "").toLowerCase() === city.toLowerCase())?.href;
  // Match by the first letters, since the original spells some cities differently (e.g. "Vijyawada").
  const iconFor = (city: string) => {
    for (const page of [network, current]) {
      const block = page?.blocks.find(b => b.type === "paragraph" && b.text.toLowerCase().slice(0, 3) === city.toLowerCase().slice(0, 3));
      const icon = block && page?.media.find(m => m.at === block.id && m.layout === "icon")?.images[0];
      if (icon) return icon;
    }
  };
  if (!c.offices.length) return null;
  return <section className={`wrap nwe-cities ${className}`.trim()}>
    <h2>{title || c.ui.networkCitiesLabel}</h2>
    <ul>{c.offices.map(o => {
      const icon = iconFor(o.city), href = cityHref(o.city);
      const inner = <>{icon ? <img src={icon.image} alt="" loading="lazy" /> : <i aria-hidden="true" />}<span>{o.city}</span></>;
      return <li key={o.city}>{href ? <Link href={href}>{inner}</Link> : onSelect ? <button type="button" onClick={() => onSelect(o.city)}>{inner}</button> : <span className="nwe-city">{inner}</span>}</li>;
    })}</ul>
  </section>;
}
/** The network map with its city card (Previous / Next) and every city with its state icon underneath. Used on the
 * Our Network page and the audience pages. */
function NetworkMapSection({ story, id }: { story?: string; id?: string }) {
  const c = useContent();
  const u = c.ui;
  const cityLinks = c.site.nav.flatMap(item => item.children || []);
  const cityHref = (city: string) => cityLinks.find(item => item.label.toLowerCase() === city.toLowerCase() || item.href.replace(/^\/+|\/+$/g, "").toLowerCase() === city.toLowerCase())?.href;
  const [selected, setSelected] = useState(c.offices[0]?.city || "");
  const current = c.offices.find((o) => o.city === selected);
  // City card: Previous / Next step through the cities (wrapping round) and the card slides with the direction.
  const index = Math.max(0, c.offices.findIndex((o) => o.city === selected));
  const [slideDir, setSlideDir] = useState(1);
  const cardBody = useRef<HTMLDivElement>(null);
  useSlideOnChange(cardBody, index, slideDir);
  const choose = (city: string) => {
    const to = c.offices.findIndex((o) => o.city === city);
    setSlideDir(to >= index ? 1 : -1);
    setSelected(city);
  };
  const step = (by: number) => {
    setSlideDir(by);
    setSelected(c.offices[(index + by + c.offices.length) % c.offices.length].city);
  };
  // Start the map animation (outline draws in, cities pop in) the first time it scrolls into view.
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLive, setMapLive] = useState(false);
  useEffect(() => {
    const el = mapRef.current;
    if (!el || !("IntersectionObserver" in window)) { setMapLive(true); return; }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { setMapLive(true); observer.disconnect(); }
    }, { threshold: .25 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <section className="nwe-map-band" id={id}>
        <div className="wrap nwe-map-layout">
          <div ref={mapRef} className={`network-map nwe-map${mapLive ? " is-live" : ""}`}>
            <svg viewBox="0 0 100 100" aria-hidden="true"><path d={networkBoundary.path} pathLength={1} /></svg>
            {c.offices.map((o, i) => (
              <button style={{ left: `${o.x}%`, top: `${o.y}%`, "--i": i } as CSSProperties} key={o.city} aria-label={o.city} aria-pressed={selected === o.city} className={selected === o.city ? "active" : ""} onClick={() => choose(o.city)}>
                <span>{o.city}</span>
              </button>
            ))}
          </div>
          <div className="nwe-side">
            {story && <p className="nwe-story">{story}</p>}
            {current && <div className="nwe-card" aria-live="polite">
              <div className="nwe-card-nav">
                <button type="button" aria-label={u.networkPrevCity} onClick={() => step(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg></button>
                <span>{index + 1} / {c.offices.length}</span>
                <button type="button" aria-label={u.networkNextCity} onClick={() => step(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></button>
              </div>
              <div className="nwe-card-body" ref={cardBody}>
              <p className="eyebrow">{u.coverage} · {current.state}</p>
              <h2>{current.city}</h2>
              <p>{current.address}</p>
              <div className="nwe-card-contacts">
                <a href={`tel:${current.phone.replaceAll(" ", "")}`}><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg></span>{current.phone}</a>
                <a href={`mailto:${current.email}`}><span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg></span>{current.email}</a>
              </div>
              {cityHref(current.city) && <Link className="nwe-card-button" href={cityHref(current.city)!}>{(u.networkCityPage || "{city}").replace("{city}", current.city)}<Arrow /></Link>}
              </div>
            </div>}
          </div>
        </div>
      </section>
      <CitiesWeServe onSelect={choose} />
    </>
  );
}
/** The Our Network page: stats first, then the map with a city card, then every city in one grid. */
function NetworkEditorial() {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const page = c.pages.find((p) => p.slug === "network")!;
  const blocks = original?.blocks || [];
  const presenceIndex = blocks.findIndex(block => block.text === "Our Presence");
  const introduction = blocks.slice(0, presenceIndex >= 0 ? presenceIndex : undefined);
  const opening = introduction.find(block => block.type === "heading");
  const statistics = introduction.flatMap(block => {
    const match = block.type === "paragraph" && block.text.trim().match(/^(\d[\d,.]*)\s*(\+?)\s+(.+)$/);
    return match ? [{ id: block.id, value: match[1], plus: match[2], label: match[3] }] : [];
  });
  const copy = introduction.filter(block => block.type === "paragraph" && !statistics.some(stat => stat.id === block.id)).map(block => block.text);
  // "Putting our name on the map. One panel at a time." → second sentence in red; first sentence of the intro as the lead.
  const headline = (opening?.text || page.title).match(/^(.+?[.!?])\s+(.+)$/)?.slice(1) || [opening?.text || page.title];
  const summary = copy[0]?.match(/^.+?[.!?](?=\s|$)/)?.[0] || copy[0];
  return (
    <div className="network-page network-editorial">
      <section className="wrap nwe-hero">
        <div className="nwe-hero-copy">
          <p className="eyebrow">{page.title}</p>
          <h1>{headline[0]}{headline[1] && <> <span>{headline[1]}</span></>}</h1>
          {summary && <p className="nwe-lead">{summary}</p>}
          <a className="nwe-hero-button" href="#network-map">{u.networkFindDealer}<Arrow /></a>
        </div>
        {u.networkHeroImage && <div className="nwe-hero-media"><Photo src={u.networkHeroImage} alt={u.networkHeroImageAlt || ""} eager /></div>}
      </section>
      {statistics.length > 0 && <section className="nwe-stats-strip">
        <dl className="wrap nwe-stats">{statistics.map(stat => <div key={stat.id}>
          <dd>{stat.value}{stat.plus && <span>+</span>}</dd><dt>{stat.label}</dt>
        </div>)}</dl>
      </section>}
      <NetworkMapSection story={copy[1]} id="network-map" />
      <ContactSection />
    </div>
  );
}
function Network({ embedded = false }: { embedded?: boolean } = {}) {
  const c = useContent();
  const currentOriginal = useOriginalPage();
  const original = embedded ? undefined : currentOriginal;
  const presenceIndex = original?.blocks.findIndex(block => block.text === "Our Presence") ?? -1;
  const supportIndex = original?.blocks.findIndex(block => block.text === "Buying Options") ?? -1;
  const introduction = original?.blocks.slice(0, presenceIndex >= 0 ? presenceIndex : undefined) || [];
  const opening = introduction.find(block => block.type === "heading");
  const statistics = introduction.flatMap(block => {
    const match = block.type === "paragraph" && block.text.trim().match(/^(\d[\d,.]*\s*\+?)\s+(.+)$/);
    return match ? [{ id: block.id, value: match[1].replace(/\s/g, ""), label: match[2] }] : [];
  });
  const supportingCopy = introduction.filter(block => block !== opening && !statistics.some(stat => stat.id === block.id));
  const cityLinks = c.site.nav.flatMap(item => item.children || []);
  const cityHref = (city: string) => cityLinks.find(item => item.label.toLowerCase() === city.toLowerCase() || item.href.replace(/^\/+|\/+$/g, "").toLowerCase() === city.toLowerCase())?.href;
  const [state, setState] = useState("all");
  const [selected, setSelected] = useState(c.offices[0]?.city || "");
  const offices = c.offices.filter((o) => state === "all" || o.state === state);
  const current = c.offices.find((o) => o.city === selected);
  return (
    <div className="network-page">
      {embedded ? <div className="wrap section"><SectionHead title={c.pages.find(p => p.slug === "network")!.title} /></div> : <Intro page={c.pages.find((p) => p.slug === "network")!} />}
      {original && <div className="wrap network-introduction">
        {opening && <h2>{opening.text}</h2>}
        {statistics.length > 0 && <dl className="network-statistics">{statistics.map(stat => <div key={stat.id}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl>}
      </div>}
      <section className="wrap network-layout">
        <div className="network-map">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <path d={networkBoundary.path} />
          </svg>
          {offices.map((o) => (
            <button
              style={{ left: `${o.x}%`, top: `${o.y}%` }}
              key={o.city}
              aria-label={o.city}
              aria-pressed={selected === o.city}
              className={selected === o.city ? "active" : ""}
              onClick={() => {
                setSelected(o.city);
              }}
            >
              <span>{o.city}</span>
            </button>
          ))}
        </div>
        <div className="network-directory">
          <label>
            {c.ui.allStates}
            <select
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setSelected(
                  c.offices.find(
                    (o) =>
                      e.target.value === "all" || o.state === e.target.value,
                  )?.city || "",
                );
              }}
            >
              <option value="all">{c.ui.allStates}</option>
              {[...new Set(c.offices.map((o) => o.state))].sort().map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <div className="city-list">
            {offices.map((o) => (
              <div className="network-city-row" key={o.city}><button
                aria-pressed={selected === o.city}
                onClick={() => setSelected(o.city)}
              >
                {o.city}
              </button>
              </div>
            ))}
          </div>
          {current && (
            <div className="city-detail">
              <p className="eyebrow">{c.ui.coverage}</p>
              <h3>{cityHref(current.city) ? <Link href={cityHref(current.city)!}>{current.city}<Arrow /></Link> : current.city}</h3>
              <p>{current.address}</p>
              <a href={`tel:${current.phone.replaceAll(" ", "")}`}>
                {current.phone}
              </a>
              <a href={`mailto:${current.email}`}>{current.email}</a>
            </div>
          )}
        </div>
      </section>
      {original && supportingCopy.length > 0 && <div className="wrap original-copy network-story"><OriginalBlocks blocks={supportingCopy} title={original.title} /></div>}
      {original && presenceIndex >= 0 && <CitiesWeServe title={original.blocks[presenceIndex].text} />}
      {original && supportIndex >= 0 && <div className="wrap original-copy network-support"><OriginalBlocks blocks={original.blocks.slice(supportIndex)} title={original.title} /></div>}
      {!embedded && <ContactSection />}
    </div>
  );
}
function MaterialInfoPage({ page }: { page: ContentPage }) {
  const original = useOriginalPage();
  const content = useContent();
  const isCore = ["fire-retardent", "low-density-poly-ethylene"].includes(page.slug);
  const isApplication = ["exterior-facade", "interior-design", "brand-identity"].includes(page.slug);
  const isThickness = /^[346]mm-acp-sheet$/.test(page.slug) || isCore;
  // The thickness pages' hero switch moves between the three thicknesses.
  const siblings = ["3mm", "4mm", "6mm"].map(t => ({ slug: `${t}-acp-sheet`, label: t.replace("mm", " mm") }));
  const specTables = isCore ? (original?.blocks || []).filter(block => block.type === "table").map(block => readSpecTable(block.rows)) : [];
  const brandHeading = page.slug === "brand-identity" ? original?.blocks.find(block => block.type === "heading" && block.text === "Approved By Leading Brands") : undefined;
  // Bind the imported form introduction by stable IDs so portal copy edits
  // cannot disconnect the form or duplicate its heading in the article.
  const enquiryIndex = page.slug === "brand-identity" ? 3 : page.slug === "fire-retardent" ? 4 : page.slug === "low-density-poly-ethylene" ? 5 : 2;
  const enquiryBlockIds = [enquiryIndex, enquiryIndex + 1].map(index => `original-${String(index).padStart(4, "0")}`);
  const enquiryTitle = original?.blocks.find(block => block.id === enquiryBlockIds[0])?.text ?? content.ui.contact;
  const enquiryDescription = original?.blocks.find(block => block.id === enquiryBlockIds[1])?.text ?? "";
  const blocks = (original?.blocks || []).filter(block => !enquiryBlockIds.includes(block.id));
  const storyParas = blocks.filter(block => block.type === "paragraph").map(block => block.text);
  // A page without a second photo of its own can use one set in the portal's UI text (applicationPhoto_<page>).
  // A photo set in the portal's UI text (applicationPhoto_<page>) comes first, then the page's own second photo.
  const storyPhoto = (content.ui[`applicationPhoto_${page.slug}`] ? { image: content.ui[`applicationPhoto_${page.slug}`], imageAlt: content.ui[`applicationPhotoAlt_${page.slug}`] || "" } : undefined)
    || original?.media.filter(m => m.layout !== "logos").flatMap(m => m.images).find(img => img.image !== page.image);
  const storyCaption = storyPhoto && photoCaption(storyPhoto.image, content.ui);
  return <div className={`thickness-page${isApplication ? " application-page" : ""}${isThickness ? " product-page" : ""}`}>
    {isThickness ? <section className={`wrap about-hero product-hero thickness-hero-new${isCore ? " is-core" : ""}`}>
      <div>
        <p className="eyebrow"><Link href="/products">{content.ui.productsCrumb}</Link> / {isCore ? content.ui.coreCrumb : content.ui.thicknessCrumb}</p>
        <h1>{original?.title || page.title}</h1>
        <p className="about-intro">{original?.description || page.description}</p>
        {/* Switch between the three thickness pages. */}
        {!isCore && <nav className="thickness-switch" aria-label={content.ui.thicknessCrumb}>
          {siblings.map(t => <Link key={t.slug} href={`/${t.slug}`} aria-current={page.slug === t.slug ? "page" : undefined}>{t.label}</Link>)}
        </nav>}
        <div className="product-hero-actions">
          <Link className="company-leader-more product-cta" href={page.cta.href}>{page.cta.label}<span className="card-arrow"><CardArrow /></span></Link>
          <Link className="product-text-link" href="/samples">{content.ui.sample}<span aria-hidden="true">→</span></Link>
        </div>
      </div>
      {page.image && <Photo src={page.image} alt={page.imageAlt} eager />}
    </section> : isApplication ? <section className={`wrap about-hero application-hero${page.image ? "" : " no-photo"}`}>
      {/* Same hero as the About pages: title and intro, the long description cut short below a hairline, then a
          quiet outline button; the photo on the right. */}
      <div>
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{original?.title || page.title}</h1>
        <p className="about-intro">{original?.description || page.description}</p>
        <Link className="company-leader-more application-cta" href={page.cta.href}>{page.cta.label}<span className="card-arrow"><CardArrow /></span></Link>
      </div>
      {page.image && <Photo src={page.image} alt={page.imageAlt} eager />}
    </section> : <section className="wrap thickness-hero">
      <div>
        {!isApplication && <Link className="breadcrumb" href="/products">← All products</Link>}
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{original?.title || page.title}</h1>
        <p className="thickness-intro">{original?.description || page.description}</p>
        <Button href={page.cta.href}>{page.cta.label}</Button>
      </div>
      {page.image && <Photo src={page.image} alt={page.imageAlt} eager />}
    </section>}
    {isThickness ? storyParas.length > 0 && <section className="wrap product-block product-overview-block thickness-overview">
      <h2>{content.ui.productOverview}</h2>
      <div className="product-overview-text"><ClampedText paras={storyParas} limit={520} /></div>
    </section> : isApplication ? storyParas.length > 0 && <section className={`wrap application-story${storyPhoto ? "" : " no-photo"}`}>
      {/* The second photo on the left, the page's full description on the right. */}
      {storyPhoto && (storyCaption ? <figure>
        <Photo src={storyPhoto.image} alt={storyPhoto.imageAlt} />
        <figcaption className="stock-note">{storyCaption}</figcaption>
      </figure> : <Photo src={storyPhoto.image} alt={storyPhoto.imageAlt} />)}
      <div>
        {content.ui[`applicationHeading_${page.slug}`] && <h2>{content.ui[`applicationHeading_${page.slug}`]}</h2>}
        {storyParas.map((text, i) => <p key={i}>{text}</p>)}
      </div>
    </section> : <div className="wrap thickness-content">
      {isCore ? <OriginalCopy groupFinishLists excludeBlockIds={enquiryBlockIds} /> : <div className="original-copy">
        <OriginalBlocks blocks={blocks.filter(block => block !== brandHeading)} title={page.title} />
      </div>}
    </div>}
    {specTables.length > 0 && <section className="wrap product-block product-specs-block">
      <h2>{content.ui.productSpecs}</h2>
      {specTables.map((t, ti) => {
        // A property table (Test method, Units, then one column per core) reads as rows with the values side by side.
        const matrix = t.header.length > 3 && t.header.some(h => /test method/i.test(h));
        const valueCols = matrix ? t.header.map((h, i) => ({ h, i })).filter(({ h, i }) => i > 0 && !/test method|units/i.test(h)) : [];
        const methodAt = t.header.findIndex(h => /test method/i.test(h)), unitsAt = t.header.findIndex(h => /units/i.test(h));
        return <div className="spec-card" key={ti}>
          {t.title && <h3>{t.title}</h3>}
          {t.values.length > 0 && <p className="spec-values">{t.values.map(v => <span key={v}>{v}</span>)}</p>}
          {matrix ? <div className="spec-matrix" style={{ "--cols": valueCols.length } as CSSProperties}>
            <div className="spec-matrix-head"><span>{t.header[0]}</span>{valueCols.map(c => <span key={c.h}>{c.h}</span>)}</div>
            {t.rows.map((r, ri) => <div className="spec-matrix-row" key={`${ri}-${r[0]}`}>
              <span><strong>{r[0]}</strong><small>{[r[methodAt], r[unitsAt]].filter(v => v && !/^[-–]$/.test(v.trim())).join(" · ")}</small></span>
              {valueCols.map(c => <span key={c.h} data-label={c.h}>{r[c.i]}</span>)}
            </div>)}
          </div> : t.rows.length > 0 && <ul className="spec-grades">{t.rows.map((r, ri) => <li key={`${ri}-${r.join("|")}`}>
            <strong>{r[0]}</strong>
            <dl>{t.header.slice(1).map((h, hi) => <div key={h}><dt>{h}</dt><dd>{r[hi + 1]}</dd></div>)}</dl>
          </li>)}</ul>}
          {t.pairs.length > 0 && <dl className="spec-pairs">{t.pairs.map(([k, v], pi) => <div key={`${pi}-${k}`}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        </div>;
      })}
    </section>}
    {brandHeading && <section className="wrap about-clients application-brands">
      <div className="about-clients-head"><h2>{brandHeading.text}</h2></div>
      <div className="about-ticker about-logo-ticker">{[content.brands.slice(0, Math.ceil(content.brands.length / 2)), content.brands.slice(Math.ceil(content.brands.length / 2))].filter(r => r.length).map((row, r) => <div className={`about-ticker-track${r ? " is-reverse" : ""}`} key={r}>
        {[0, 1].map(copy => <ul key={copy} aria-hidden={copy ? true : undefined}>{row.map(brand => <li key={brand.name}>
          {brand.image ? <img src={brand.image} alt={copy ? "" : brand.imageAlt || brand.name} loading="lazy" /> : <span>{brand.name}</span>}
        </li>)}</ul>)}
      </div>)}</div>
    </section>}
    <section className="wrap section material-enquiry" aria-labelledby="material-enquiry-title">
      <div className="material-enquiry-intro">
        <h2 id="material-enquiry-title">{enquiryTitle}</h2>
        {enquiryDescription && <p>{enquiryDescription}</p>}
      </div>
      <EnquiryForm c={content} type="contact" useCase={original?.title || page.title} context={{page: page.slug}} />
    </section>
    <ContactSection />
  </div>;
}
function AwardsList() {
  const original = useOriginalPage();
  if (!original) return null;
  // Award photos sit above their captions (originalPages media); without photos the captions stay a list.
  if (original.media.some(m => m.layout === "captioned")) return <div className="original-copy awards-gallery">
    <OriginalBlocks blocks={original.blocks.filter(block => !(block.type === "link" && block.text === "Load More"))} title={original.title} />
  </div>;
  return <div className="original-copy">
    <ul>{original.blocks.filter(block => block.type === "paragraph").map(block => <li key={block.id}>{block.text}</li>)}</ul>
    <OriginalBlocks blocks={original.blocks.filter(block => block.type !== "paragraph")} title={original.title} />
  </div>;
}
/** Vision / Mission card: icon, label and the full statement. */
function StatementCard({ label, text, icon }: { label: string; text: string; icon: ReactNode }) {
  return <article className="about-statement">
    <span className="about-statement-icon" aria-hidden="true"><svg viewBox="0 0 24 24">{icon}</svg></span>
    <h2>{label}</h2>
    <p className="about-statement-text">{text}</p>
  </article>;
}
/** The buying-guide book: pages behind a hinged cover, which opens a little when the book is hovered. */
/** A book drawn in CSS, or the guide's real cover when one is set (portal: aboutGuideCoverImage). */
function GuideBook({ children, cover }: { children: ReactNode; cover?: string }) {
  return <div className="about-guide-cover" aria-hidden="true">
    <div className={`about-guide-volume${cover ? " has-photo" : ""}`}>
      <div className="about-guide-pages" />
      <div className={`about-guide-book${cover ? " has-photo" : ""}`}>{cover ? <img className="about-guide-photo" src={cover} alt="" /> : children}</div>
    </div>
    <div className="about-guide-shadow" />
  </div>;
}
/** The five "About CityBond" pages share one template: title and intro beside a photo, then each page's own
 *  content laid out for what it is (timeline, values, labs, awards, clients). */
const ABOUT_PAGES = ["about", "about/vision-mission", "about/infrastructure", "awards", "about/clientele"];
const capitalise = (text: string) => text === text.toUpperCase() ? text.toLowerCase().replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase()).replace(/'S\b/g, "'s") : text.charAt(0).toUpperCase() + text.slice(1);
function AboutPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const all = original?.blocks || [];
  // The old site's sidebar ("Buying Options", "Talk to Our ACP Expert", "Request a Callback") ends each page.
  const stop = all.findIndex(b => b.text === "Buying Options" || b.text === "Load More" || (b.type === "heading" && /^(talk to our acp expert|request a call)/i.test(b.text)));
  const blocks = stop >= 0 ? all.slice(0, stop) : all;
  const media = (id: string) => original?.media.find(m => m.at === id)?.images || [];
  const slug = page.slug;
  const heading = original?.title || page.title;
  const intro = [original?.description, page.description, slug === "awards" ? u.awardsIntro : undefined].find(text => text && text.trim().toLowerCase() !== heading.trim().toLowerCase());
  const sectionsFrom = (list: typeof blocks) => list.reduce<{ heading?: (typeof blocks)[number]; blocks: typeof blocks }[]>((groups, block) => {
    if (block.type === "heading") groups.push({ heading: block, blocks: [] });
    else if (!groups.length) groups.push({ blocks: [block] });
    else groups[groups.length - 1].blocks.push(block);
    return groups;
  }, []);
  // About: the opening paragraph sits under the intro at the top, beside the photo.
  const heroLead = slug === "about" || slug === "about/infrastructure" || slug === "about/clientele" ? (blocks[0]?.type === "paragraph" ? blocks[0] : undefined) : undefined;
  // Vision: "As a customer-focused company, CityBond's steadfast mission is to create customers for life." leads the page.
  const visionLead = slug === "about/vision-mission" ? blocks.find(b => /customers for life/i.test(b.text))?.text : undefined;
  // …followed by the paragraph on the six core values, as the description under it (like About's opening paragraph).
  const visionDescription = slug === "about/vision-mission" ? blocks.find(b => /core values/i.test(b.text))?.text : undefined;
  let body: ReactNode = null;
  if (slug === "about") {
    const isYear = (text: string) => /^\d{4}(?:\s*[-–]\s*\d{4})?$/.test(text.trim());
    const groups = sectionsFrom(blocks);
    const journeyTitle = groups.find(g => g.heading && !isYear(g.heading.text) && groups[groups.indexOf(g) + 1]?.heading && isYear(groups[groups.indexOf(g) + 1].heading!.text));
    // Sections after the journey ("CityBond, Today", the buying guide): main headings that aren't a year or its title.
    const rest = groups.filter(g => g.heading && !isYear(g.heading.text) && g !== journeyTitle && g.heading.level <= 3);
    // Each year's heading is followed by its title (a smaller heading), which sectionsFrom splits off: join them back.
    const milestones = groups.reduce<{ year: string; title?: string; text: string[]; photo?: { image: string; imageAlt: string } }[]>((list, g) => {
      if (g.heading && isYear(g.heading.text)) list.push({ year: g.heading.text, text: [] });
      else if (list.length && g.heading && g.heading.level >= 4 && !list[list.length - 1].title) list[list.length - 1].title = g.heading.text;
      else return list;
      const item = list[list.length - 1];
      for (const b of g.blocks) { item.text.push(b.text.replace(/^\d{4}\s+/, "")); item.photo ||= media(b.id)[0]; }
      return list;
    }, []);
    // The page photo (Sh. DV Mittal) belongs with 1981, where his story starts, not at the top of the page.
    if (page.image && milestones[0] && !milestones[0].photo) milestones[0].photo = { image: page.image, imageAlt: page.imageAlt };
    const stats = [1, 2, 3, 4].map(n => ({ value: u[`aboutStat${n}Value`], label: u[`aboutStat${n}Label`] })).filter(s => s.value && s.label);
    body = <>
      {stats.length > 0 && <dl className="wrap about-stats">{stats.map(s => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}</dl>}
      {milestones.length > 0 && <section className="wrap about-journey">
        {journeyTitle?.heading && <h2>{capitalise(journeyTitle.heading.text)}</h2>}
        <ol className="company-timeline">{milestones.map(m => <li key={m.year} className={m.photo ? "has-photo" : undefined}>
          <div className="company-timeline-year">{m.year}</div>
          <div className="company-timeline-copy">
            <div>{m.title && <h3>{m.title}</h3>}{m.text.map((t, i) => <p key={i}>{t}</p>)}</div>
            {m.photo && <Photo src={m.photo.image} alt={m.photo.imageAlt} />}
          </div>
        </li>)}</ol>
      </section>}
      {rest.map(g => {
        const photo = g.blocks.flatMap(b => media(b.id))[0];
        const byline = g.blocks.find(b => /^written by/i.test(b.text));
        if (byline) {
          // "Written by India's Leading Exterior Cladding Expert – Mohit Mittal": the guide as a book cover beside
          // its summary, with the author named (and pictured, if there's a photo) and a way to ask for it.
          const [credit, author] = byline.text.replace(/^written by\s*/i, "").split(/\s+[–—-]\s+/);
          const authorPhoto = author && u.aboutGuideAuthorImage;
          const paras = g.blocks.filter(b => b !== byline);
          return <section className="wrap about-guide" key={g.heading!.id}>
            <GuideBook cover={u.aboutGuideCoverImage}>
              <img src={c.site.footerLogo || c.site.logo} alt="" />
              <span>{u.aboutGuideCoverLabel}</span>
              <strong>{g.heading!.text}</strong>
              {author && <em>{author}</em>}
            </GuideBook>
            <div className="about-guide-copy">
              <p className="eyebrow">{u.aboutGuideEyebrow}</p>
              <h2>{g.heading!.text}</h2>
              {author && <div className="about-guide-author">
                {authorPhoto ? <img src={authorPhoto} alt="" /> : <span aria-hidden="true">{author.split(" ").map(w => w[0]).join("").slice(0, 2)}</span>}
                <div><strong>{author}</strong><small>{credit}</small></div>
              </div>}
              {paras.map((b, i) => <p key={b.id} className={i === 0 ? "about-guide-lead" : undefined}>{b.text}</p>)}
              <div className="about-guide-actions">
                <Link className="about-guide-primary" href={u.aboutGuideCtaHref || "/contact"}>{u.aboutGuideCta}<Arrow /></Link>
                <Link className="about-guide-secondary" href="/catalogue-download">{u.aboutGuideSecondary}</Link>
              </div>
            </div>
          </section>;
        }
        return <section className="wrap about-today" key={g.heading!.id}>
          <div>
            <h2>{g.heading!.text}</h2>
            <ul className="about-ticks">{g.blocks.map(b => <li key={b.id}>{b.text}</li>)}</ul>
          </div>
          {photo && <Photo src={photo.image} alt={photo.imageAlt} />}
        </section>;
      })}
    </>;
  } else if (slug === "about/vision-mission") {
    const groups = sectionsFrom(blocks);
    const statements = groups.filter(g => g.heading && /vision|mission/i.test(g.heading.text) && !/value/i.test(g.heading.text));
    const valuesGroup = groups.find(g => g.heading && /value/i.test(g.heading.text));
    const parsed = (valuesGroup?.blocks || []).map(b => b.text.match(/^([^:–]{2,40}):\s*(.+?)\s*[–-]\s*(.+)$/));
    const values = parsed.flatMap(m => m ? [{ name: m[1].trim(), tagline: m[2].trim(), text: m[3].trim() }] : []);
    // Both intro lines now sit at the top of the page, so the values start straight after their heading.
    const valuesIntro: typeof blocks = [];
    const valueIcon: Record<string, ReactNode> = {
      innovation: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />,
      integrity: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
      quality: <><circle cx="12" cy="9" r="6" /><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7" /></>,
      commitment: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
      caring: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
      customer: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>,
    };
    const iconFor = (name: string) => valueIcon[Object.keys(valueIcon).find(key => name.toLowerCase().startsWith(key)) || ""];
    body = <>
      <section className="wrap about-statements">{statements.map((g, i) => {
        return <StatementCard key={g.heading!.id} label={g.heading!.text} text={g.blocks.map(b => b.text).join(" ")}
          icon={i === 0 ? <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></> : <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>} />;
      })}</section>
      {valuesGroup && <section className="wrap about-values">
        <div className="about-values-head">
          <h2>{valuesGroup.heading!.text.replace(/:\s*$/, "")}</h2>
          {valuesIntro.map(b => <p key={b.id}>{b.text}</p>)}
        </div>
        <ol>{values.map((v, i) => <li key={v.name}>
          <span className="about-value-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <span className="about-value-icon" aria-hidden="true"><svg viewBox="0 0 24 24">{iconFor(v.name)}</svg></span>
          <h3>{v.name}</h3>
          <p className="about-value-tagline">{v.tagline}</p>
          <p>{v.text}</p>
        </li>)}</ol>
      </section>}
    </>;
  } else if (slug === "about/infrastructure") {
    const groups = sectionsFrom(blocks);
    const sections = groups.filter(g => g.heading);
    const stats = [1, 2, 3, 4].map(n => ({ value: u[`infraStat${n}Value`], label: u[`infraStat${n}Label`] })).filter(st => st.value && st.label);
    body = <>
      {stats.length > 0 && <dl className="wrap about-stats">{stats.map(st => <div key={st.label}><dt>{st.value}</dt><dd>{st.label}</dd></div>)}</dl>}
      {sections.map((g, index) => {
        const head = g.heading!;
        const logos = g.blocks.flatMap(b => original?.media.find(m => m.at === b.id && m.layout === "logos")?.images || []);
        const photo = [head, ...g.blocks].flatMap(b => original?.media.filter(m => m.at === b.id && m.layout !== "logos").flatMap(m => m.images) || [])[0];
        const tests = g.blocks.find(b => b.type === "list")?.items || [];
        if (logos.length) return <section className="wrap about-certified" key={head.id}>
          <div className="about-certified-head"><h2>{head.text.replace(/\.$/, "")}</h2><div>{g.blocks.map(b => <p key={b.id}>{b.text.replace(/\.{2,}$/, ".")}</p>)}</div></div>
          {/* A ticker that keeps sliding: the list runs twice so it loops without a gap; the copy is hidden from screen readers. */}
          <div className="about-ticker">
            <div className="about-ticker-track">
              {[0, 1].map(copy => <ul key={copy} aria-hidden={copy ? true : undefined}>{logos.map(l => <li key={l.image}><img src={l.image} alt="" loading="lazy" /><span>{l.imageAlt}</span></li>)}</ul>)}
            </div>
          </div>
        </section>;
        // Each test gets its own photo tile (cut from the lab collage; set per test in the portal's UI text).
        if (tests.length) return <section className="wrap about-labs" key={head.id}>
          <h2>{head.text.replace(/(\d)\+(\S)/, "$1+ $2")}</h2>
          <ol>{tests.map((t, i) => {
            const m = t.replace(/^\d+\.\s*/, "").match(/^(.+?)\s*\((.+)\)\s*$/);
            const image = u[`infraLabPhoto${i + 1}`] || photo?.image;
            return <li key={t}>
              {image && <div className="about-lab-photo"><img src={image} alt="" loading="lazy" /></div>}
              <div className="about-lab-text">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <div><strong>{m ? m[1] : t}</strong>{m && <p>{capitalise(m[2].replace(/^for\s+/i, ""))}</p>}</div>
              </div>
            </li>;
          })}</ol>
        </section>;
        const points = g.blocks.map(b => b.text.match(/^([^:]{4,80}):\s+(.+)$/));
        // Photo sides alternate among the photo sections only.
        const side = sections.slice(0, index).filter(o => o.blocks.every(b => b.type !== "list") && [o.heading!, ...o.blocks].some(b => original?.media.some(m => m.at === b.id && m.layout !== "logos"))).length;
        return <section className={`wrap about-feature${photo ? "" : " no-photo"}${photo && side % 2 ? " is-flipped" : ""}`} key={head.id}>
          <div>
            <h2>{head.text}</h2>
            {g.blocks.map((b, i) => points[i] ? null : <p key={b.id}>{b.text}</p>)}
            {points.some(Boolean) && <ol className="about-points">{points.map((m, i) => m && <li key={g.blocks[i].id}>
              <span aria-hidden="true">{String(points.slice(0, i + 1).filter(Boolean).length).padStart(2, "0")}</span>
              <div><strong>{m[1]}</strong><p>{m[2]}</p></div>
            </li>)}</ol>}
          </div>
          {photo && <Photo src={photo.image} alt={photo.imageAlt} />}
        </section>;
      })}
    </>;
  } else if (slug === "about/clientele") {
    const groups = sectionsFrom(blocks);
    const lead = groups.find(g => !g.heading);
    const leadPhoto = u.clienteleStoriesImage
      ? { image: u.clienteleStoriesImage, imageAlt: u.clienteleStoriesImageAlt }
      : lead?.blocks.flatMap(b => media(b.id))[0];
    const storiesCaption = leadPhoto && photoCaption(leadPhoto.image, u);
    const brandsHeading = groups.find(g => g.heading && /brand/i.test(g.heading.text))?.heading;
    const stories = groups.find(g => g.heading && /stor/i.test(g.heading.text));
    const quotes = (stories?.blocks || []).reduce<{ quote: string; role?: string }[]>((list, b) => {
      if (b.text.length > 80) list.push({ quote: b.text });
      else if (list.length) list[list.length - 1].role = b.text;
      return list;
    }, []);
    // Two ticker rows sliding in opposite directions; each row's list runs twice so it loops without a gap.
    const half = Math.ceil(c.brands.length / 2);
    const brandRows = [c.brands.slice(0, half), c.brands.slice(half)].filter(r => r.length);
    body = <>
      {brandsHeading && <section className="wrap about-clients">
        <div className="about-clients-head"><h2>{brandsHeading.text}</h2>{u.clienteleBrandsNote && <p>{u.clienteleBrandsNote}</p>}</div>
        <div className="about-ticker about-logo-ticker">{brandRows.map((row, r) => <div className={`about-ticker-track${r ? " is-reverse" : ""}`} key={r}>
          {[0, 1].map(copy => <ul key={copy} aria-hidden={copy ? true : undefined}>{row.map(brand => <li key={brand.name}>
            {brand.image ? <img src={brand.image} alt={copy ? "" : brand.imageAlt || brand.name} loading="lazy" /> : <span>{brand.name}</span>}
          </li>)}</ul>)}
        </div>)}</div>
      </section>}
      {quotes.length > 0 && <section className={`wrap about-stories${leadPhoto ? "" : " no-photo"}`}>
        {leadPhoto && <div className="about-stories-photo">
          <Photo src={leadPhoto.image} alt={leadPhoto.imageAlt} />
          {storiesCaption && <span className="stock-note">{storiesCaption}</span>}
        </div>}
        <div>
          <h2>{stories!.heading!.text}</h2>
          {quotes.map(q => <figure key={q.quote}>
            <span aria-hidden="true">“</span>
            <blockquote>{q.quote}</blockquote>
            {q.role && <figcaption>{q.role}</figcaption>}
          </figure>)}
        </div>
      </section>}
    </>;
  } else if (slug === "awards") {
    // One row per award or event (repeat captions merge), newest year first; each row shows all its photos.
    type Award = { key: string; title: string; year: string; photos: { id: string; image: string; alt: string }[] };
    const rows: Award[] = [];
    for (const b of blocks) {
      const caption = capitalise(b.text.trim());
      const key = caption.toLowerCase();
      const year = caption.match(/\b(19|20)\d\d\b/)?.[0] || "";
      const photos = media(b.id).slice(0, 1).map(img => ({ id: b.id, image: img.image, alt: img.imageAlt || caption }));
      if (!photos.length) continue;
      const row = rows.find(r => r.key === key);
      if (row) row.photos.push(...photos);
      else rows.push({ key, year, title: /\d(st|nd|rd|th)\s+\w+\s+\d{4}$/.test(caption) ? caption.replace(/,?\s*\d+(st|nd|rd|th)\s+\w+\s+\d{4}$/, "") : caption.replace(/\s+(19|20)\d\d$/, ""), photos });
    }
    rows.sort((a, b) => (b.year || "0").localeCompare(a.year || "0"));
    // A gallery: each award spans as many columns as it has photos (up to three); every photo shares one height.
    body = <section className="wrap about-awards">
      <ol>{rows.map(r => <li key={r.key} style={{ "--span": Math.min(3, r.photos.length) } as CSSProperties}>
        <div className="about-award-photos">{r.photos.map(ph => <AwardPhoto key={ph.id} src={ph.image} alt={ph.alt} />)}</div>
        <div className="about-award-head">
          {r.year && <span className="about-award-year">{r.year}</span>}
          <h2>{r.title}</h2>
        </div>
      </li>)}</ol>
    </section>;
  }
  // The main About page's own photo (Sh. DV Mittal) moves into the journey; the top uses a separate photo, if set.
  const main = slug === "about";
  const visionPage = slug === "about/vision-mission";
  const heroImage = main ? u.aboutHeroImage : page.image;
  const heroAlt = main ? u.aboutHeroImageAlt || "" : page.imageAlt;
  return <div className={`company-page about-page about-${slug.split("/").pop()}`}>
    <section className={`wrap about-hero${heroImage ? "" : " no-photo"}${visionPage ? " is-vision" : ""}`}>
      <div>
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{heading}</h1>
        {intro && <p className="about-intro">{intro}</p>}
        {heroLead && <div className="about-hero-lead"><ClampedText paras={[heroLead.text]} limit={260} /></div>}
        {visionLead && <p className="about-vision-lead">{visionLead.split(/(create customers for life)/i).map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</p>}
        {visionDescription && <p className="about-hero-lead">{visionDescription}</p>}
        {slug === "awards" && u.awardsDescription && <p className="about-hero-lead">{u.awardsDescription}</p>}
      </div>
      {heroImage && <Photo src={heroImage} alt={heroAlt} eager />}
    </section>
    {body}
    <ContactSection />
  </div>;
}
/** A co-founder's own page: photo beside name, role and links; the story in short paragraphs; then the other
 *  co-founder and a way back to the team. Role and areas come from the Management page's copy. */
function LeaderPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const managementPage = c.pages.find(p => p.slug === "about/leadership");
  const name = original?.title || page.title;
  const person = c.team.find(p => p.name === name);
  // The page's first heading reads "Co-Founder and Director Finance, Human Resources, …": role, then areas.
  const heading = original?.blocks.find(b => b.type === "heading")?.text || "";
  const split = heading.match(/^(.*?\bDirector)\s+(.+)$/i);
  const role = person?.role || split?.[1];
  const areas = split?.[2];
  const photo = page.image;
  const social = original?.blocks.find(b => b.type === "link" && /^https?:/.test(b.href || ""));
  // LinkedIn: the address set in the portal's UI text (leaderLinkedInUrl_<page>), else a link on the imported page.
  const ownLink = u[`leaderLinkedInUrl_${page.slug}`]?.trim();
  const linkedIn = (ownLink && /^https:\/\/[^\s]+$/.test(ownLink) ? ownLink : "") || social?.href;
  // The story arrives as one long paragraph: split it into short ones of about two sentences
  // (not after "Mr." or initials like "D.V.").
  const story = (original?.blocks.filter(b => b.type === "paragraph").map(b => b.text).join(" ") || "")
    .replace(/([a-z])\s+(A visionary)/g, "$1. $2")
    .split(/(?<!\bMrs?\.|\bDr\.|\b[A-Z]\.|\b[A-Z]\.[A-Z]\.)(?<=[.!?])\s+(?=[A-Z])/).reduce<string[][]>((paras, sentence) => {
      if (!paras.length || paras[paras.length - 1].length >= 2) paras.push([]);
      paras[paras.length - 1].push(sentence);
      return paras;
    }, []).map(p => p.join(" "));
  const others = c.team.filter(p => p.name !== name).map(p => {
    const slug = p.name.toLowerCase().replace(/[^a-z]+/g, "-");
    const other = c.pages.find(x => x.slug === slug);
    return { ...p, href: other ? `/${slug}` : undefined, image: p.image || other?.image };
  }).filter(p => p.href);
  return <div className="company-page leader-page">
    <section className="wrap leader-hero">
      {photo && <div className="leader-photo"><img src={photo} alt={page.imageAlt || name} /></div>}
      <div>
        <p className="eyebrow"><Link href="/our-management">{managementPage?.title || original?.title}</Link></p>
        <h1>{name}</h1>
        <p className="leader-role">{role}</p>
        {areas && <ul className="leader-areas">{areas.split(/\s*(?:,|\band\b)\s*/).filter(Boolean).map(a => <li key={a}>{a}</li>)}</ul>}
        {person?.description && <p className="leader-lead">{person.description}</p>}
        {linkedIn && <a className="leader-social" href={linkedIn} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11Z" /></svg>
          {u.leaderLinkedIn}
        </a>}
      </div>
    </section>
    {story.length > 0 && <section className="wrap leader-story">
      <h2>{u.leaderStory}</h2>
      <div>{story.map((p, i) => <p key={i}>{p}</p>)}</div>
    </section>}
    {others.length > 0 && <section className="wrap leader-others">
      <p className="eyebrow">{u.leaderAlsoMeet}</p>
      {others.map(o => <Link className="leader-other" href={o.href!} key={o.name}>
        {o.image && <img src={o.image} alt="" loading="lazy" />}
        <span><strong>{o.name}</strong><small>{o.role}</small><em>{o.description}</em></span>
        <span className="company-leader-more">{u.managementKnowMore}<span className="card-arrow"><CardArrow /></span></span>
      </Link>)}
    </section>}
    <ContactSection />
  </div>;
}
function CompanyPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const original = useOriginalPage();
  const leadership = page.slug === "about/leadership";
  const awards = page.slug === "awards";
  const isYear = (text: string) => /^\d{4}(?:\s*[-–]\s*\d{4})?$/.test(text.trim());
  const historyStart = page.slug === "about" ? original?.blocks.findIndex(block => block.type === "heading" && isYear(block.text)) ?? -1 : -1;
  const historyStop = original?.blocks.findIndex((block, index) => index > historyStart && block.type === "heading" && block.level <= 2 && !isYear(block.text)) ?? -1;
  const historyEnd = historyStop >= 0 ? historyStop : original?.blocks.length ?? 0;
  const milestones = original && historyStart >= 0 ? original.blocks.slice(historyStart, historyEnd).reduce<typeof original.blocks[]>((groups, block) => {
    if (block.type === "heading" && isYear(block.text)) groups.push([]);
    groups[groups.length - 1].push(block);
    return groups;
  }, []) : [];
  const companyPages = c.pages.filter(p => p.slug.startsWith("about") || p.slug === "awards");
  return <div className="company-page">
    {leadership ? <section className="wrap about-hero no-photo">
      <div>
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{original?.title || page.title}</h1>
        {c.ui.managementIntro && <p className="about-intro">{c.ui.managementIntro}</p>}
      </div>
    </section> : <section className={`wrap company-hero${!page.image ? " company-hero-text" : ""}`}>
      <div>
        {page.slug !== "about" && <Link className="breadcrumb" href="/about">← {c.pages.find(p => p.slug === "about")?.title}</Link>}
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{original?.title || page.title}</h1>
        {(original?.description || page.description) && <p className="company-intro">{original?.description || page.description}</p>}
      </div>
      {page.image && <Photo src={page.image} alt={page.imageAlt} eager />}
    </section>}
    <div className="wrap company-content">
      {awards ? <AwardsList /> : leadership && original ? <div className="company-leaders">
        {/* The two leaders side by side; each card opens that person's own page. */}
        {original.blocks.reduce<typeof original.blocks[]>((groups, block) => {
          if (block.type === "heading" && c.team.some(person => person.name === block.text)) groups.push([]);
          if (!groups.length) groups.push([]);
          groups[groups.length - 1].push(block);
          return groups;
        }, []).map((blocks, i) => {
          const person = c.team.find(person => person.name === blocks[0]?.text);
          const photo = original.media.find(m => m.at === blocks[0]?.id)?.images[0];
          const role = blocks.find((b, j) => j > 0 && b.type === "heading")?.text || person?.role;
          const link = blocks.find(b => b.type === "link");
          const image = person?.image || photo?.image;
          const inner = <>
            {image && <div className="company-leader-photo"><img src={image} alt={person?.imageAlt || photo?.imageAlt || ""} loading={i ? "lazy" : "eager"} /></div>}
            <div>
              <h2>{blocks[0]?.text}</h2>
              {role && <p className="company-leader-role">{role}</p>}
              {link?.text && <p className="company-leader-areas">{link.text}</p>}
              {person?.description && <p className="company-leader-note">{person.description}</p>}
              {link?.href && <span className="company-leader-more">{c.ui.managementKnowMore}<span className="card-arrow"><CardArrow /></span></span>}
            </div>
          </>;
          return <article key={blocks[0]?.id || i}>{link?.href ? <Link href={link.href}>{inner}</Link> : inner}</article>;
        })}
      </div> : original ? <div className="original-copy company-copy">
        {original.blocks.map((block, index) => index === historyStart ? <ol className="company-timeline" key={block.id}>
          {milestones.map(([year, ...blocks]) => <li key={year.id}>
            <div className="company-timeline-year">{year.text}</div>
            <div className="company-timeline-copy"><OriginalBlocks blocks={blocks} title={page.title} /></div>
          </li>)}
        </ol> : historyStart >= 0 && index > historyStart && index < historyEnd ? null : block.type === "heading" && block.text === "Approved By Leading Brands" ?
          <section className="home-brands" key={block.id}>
            <h2>{block.text}</h2>
            <div>{c.brands.map(brand => <span key={brand.name}>{brand.image ? <Photo src={brand.image} alt={brand.imageAlt} /> : brand.name}</span>)}</div>
          </section> : <OriginalBlocks key={block.id} blocks={[block]} title={page.title} />)}
      </div> : <div className="original-copy">{page.body.map((text, i) => <p key={i}>{text}</p>)}</div>}
    </div>
    {!leadership && <nav className="wrap company-navigation" aria-label={c.ui.aboutLinks}>
      <p className="eyebrow">{c.ui.aboutLinks}</p>
      <div>{companyPages.filter(p => p.slug !== page.slug).map(p => <Link href={`/${p.slug}`} key={p.slug}>{p.title}<Arrow /></Link>)}</div>
    </nav>}
    <ContactSection />
  </div>;
}
type LegalBlock = { id: string; kind: "h2" | "h3" | "p" | "short" | "ul" | "ol"; text: string; items: string[] };
const looksLikeHeading = (text: string) => text.length > 2 && text.length < 80 && !/[.:;,]$/.test(text.trim()) && !/^\d/.test(text);
/** Turn imported legal copy (headings stored as plain paragraphs) into a structured document. */
function legalBlocks(blocks: OriginalPage["blocks"]): LegalBlock[] {
  const out: LegalBlock[] = [];
  blocks.forEach((b, i) => {
    const text = (b.text || "").trim();
    if (b.type === "list") {
      const items = b.items.map(t => t.trim()).filter(Boolean);
      // A one-item uppercase list is how the source marks a numbered main section.
      if (items.length === 1 && items[0] === items[0].toUpperCase() && /[A-Z]/.test(items[0])) { out.push({ id: b.id, kind: "h2", text: items[0], items: [] }); return; }
      const prev = out[out.length - 1];
      const ordered = items.every(t => /^\d+\.\s/.test(t));
      const clean = items.map(t => t.replace(/^\d+\.\s*/, ""));
      if (prev && prev.kind === (ordered ? "ol" : "ul")) prev.items.push(...clean);
      else out.push({ id: b.id, kind: ordered ? "ol" : "ul", text: "", items: clean });
      return;
    }
    if (!text) return;
    if (text === text.toUpperCase() && /[A-Z]{3}/.test(text) && text.length < 60) { out.push({ id: b.id, kind: "h2", text, items: [] }); return; }
    if (looksLikeHeading(text)) {
      const next = (blocks[i + 1]?.text || blocks[i + 1]?.items?.[0] || "").trim();
      const prevIsHeading = out.length > 0 && (out[out.length - 1].kind === "h2" || out[out.length - 1].kind === "h3");
      // Address lines and short labels inside a section stay as text.
      if (/\d{3}|road|ltd|area/i.test(text)) { out.push({ id: b.id, kind: "short", text, items: [] }); return; }
      // Nest it under the current section when it continues that section's subject ("Content" → "Content Backups",
      // "Severability and Waiver" → "Waiver"), when it directly follows a heading, or when sections are marked in capitals.
      const parent = [...out].reverse().find(x => x.kind === "h2")?.text.toLowerCase() || "";
      const first = text.toLowerCase().split(/\s+/)[0];
      const continues = parent && parent !== text.toLowerCase() && first.length > 3 && parent.split(/\s+/).includes(first);
      const lastWord = text.toLowerCase().split(/\s+/).pop() || "";
      const endsParent = parent.endsWith(` ${lastWord}`) && text.split(/\s+/).length === 1;
      out.push({ id: b.id, kind: (prevIsHeading && !looksLikeHeading(next)) || continues || endsParent || out.some(x => x.kind === "h2" && x.text === x.text.toUpperCase()) ? "h3" : "h2", text, items: [] });
      return;
    }
    out.push({ id: b.id, kind: "p", text, items: [] });
  });
  return out;
}
const sentenceCase = (text: string) => text === text.toUpperCase() ? text.charAt(0) + text.slice(1).toLowerCase() : text;
/** Privacy policy and terms: a readable document with a sticky contents list. */
function LegalPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const original = useOriginalPage();
  const doc = useMemo(() => legalBlocks(original?.blocks || []), [original]);
  const updated = [original?.description, ...(original?.blocks || []).slice(0, 2).map(b => b.text)].find(t => t && /updated/i.test(t));
  const body = doc.filter(b => !(b.kind === "p" && b.text === updated));
  const sections = body.filter(b => b.kind === "h2");
  const [active, setActive] = useState(sections[0]?.id || "");
  useEffect(() => {
    const els = sections.map(s => document.getElementById(`legal-${s.id}`)).filter(Boolean) as HTMLElement[];
    if (!els.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActive(visible.target.id.replace("legal-", ""));
    }, { rootMargin: "-120px 0px -65% 0px" });
    els.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);
  const other = page.slug === "privacy" ? c.pages.find(p => p.slug === "terms") : c.pages.find(p => p.slug === "privacy");
  let n = 0;
  return (
    <div className="legal-page">
      <section className="wrap legal-hero">
        <h1>{original?.title || page.title}</h1>
        <div className="legal-meta">
          {updated && <span>{updated.replace(/^Our Terms and Conditions were /, "").replace(/\.$/, "").replace(/^last/, "Last")}</span>}
          {other && <Link href={`/${other.slug}`}>{other.title}</Link>}
        </div>
      </section>
      <div className="wrap legal-layout">
        {sections.length > 2 && <nav className="legal-toc" aria-label={c.ui.legalContents}>
          <p>{c.ui.legalContents}</p>
          <ol>{sections.map(s => <li key={s.id}><a href={`#legal-${s.id}`} aria-current={active === s.id ? "true" : undefined}>{sentenceCase(s.text).replace(/^\d+\.\s*/, "")}</a></li>)}</ol>
        </nav>}
        <article className="legal-body">
          {body.map((b, bi) => {
            if (b.kind === "h2") { n++; return <h2 key={b.id} id={`legal-${b.id}`}><span>{String(n).padStart(2, "0")}</span>{sentenceCase(b.text).replace(/^\d+\.\s*/, "")}</h2>; }
            if (b.kind === "h3") return <h3 key={b.id}>{b.text}</h3>;
            if (b.kind === "ul" || b.kind === "ol") { const L = b.kind; return <L key={b.id}>{b.items.map((t, i) => {
              const term = t.match(/^("[^"]{1,40}")(.*)$/);
              return <li key={i}>{term ? <><strong>{term[1]}</strong>{term[2]}</> : t}</li>;
            })}</L>; }
            if (/^In Short:/i.test(b.text)) return <p key={b.id} className="legal-short"><strong>{c.ui.legalKeyPoint}</strong>{b.text.replace(/^In Short:\s*/i, "")}</p>;
            const q = b.text.match(/^([^?]{8,140}\?)\s+(.+)$/);
            if (q) return <p key={b.id} className="legal-qa"><strong>{q[1]}</strong> {q[2]}</p>;
            // "Sensitive Information. When necessary…": bold short Title Case labels that open a paragraph.
            const label = b.text.match(/^((?:[A-Z][\w’'-]*\s?){1,5}\.)\s+(.+)$/);
            if (label && label[1].length < 48 && label[2].length > 20) return <p key={b.id} className="legal-qa"><strong>{label[1]}</strong> {label[2]}</p>;
            // Short lines next to an address line ("71/6 F, Rama Road…") belong to the same address block.
            const address = b.kind === "short" || (b.text.length < 60 && /\d|road|area|ltd/i.test(b.text) && [body[bi - 1], body[bi + 1]].some(x => x?.kind === "short"));
            return <p key={b.id} className={address ? "legal-address" : undefined}>{b.text}</p>;
          })}
          <aside className="legal-contact">
            <div><h2>{c.ui.legalQuestions}</h2><p>{c.ui.legalQuestionsText}</p></div>
            <div className="legal-contact-actions">
              <a className="legal-btn legal-btn-primary" href={`mailto:${c.site.email}`}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>{c.site.email}</a>
              <a className="legal-btn" href={`tel:${c.site.phone.replaceAll(" ", "")}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>{c.site.phone}</a>
            </div>
          </aside>
        </article>
      </div>
    </div>
  );
}
const CITY_SECTIONS = ["CityBond: Reliable", "Trusted by Names", "Approved By Leading Brands", "High-Performance Product Range", "Download Latest Brochure", "Industries We Serve", "Why Citybond", "Request a Call-back", "Frequently Asked Questions"];
/** The 18 city pages share one structure; detect it by their section headings. */
function isCityPage(page?: OriginalPage) {
  const headings = page?.blocks.filter(b => b.type === "heading").map(b => b.text.toLowerCase()) || [];
  return ["industries we serve", "why citybond?", "frequently asked questions"].every(h => headings.includes(h));
}
const firstSentence = (text = "") => text.match(/^.+?[.!?](?=\s|$)/)?.[0] || text;
/** One template for every city page: content comes from that city's imported copy. */
function CityPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage()!;
  const blocks = original.blocks;
  const at = (label: string) => blocks.findIndex(b => b.type === "heading" && b.text.toLowerCase().startsWith(label.toLowerCase()));
  const section = (label: string) => {
    const start = at(label);
    if (start < 0) return [];
    const next = blocks.findIndex((b, i) => i > start && b.type === "heading" && CITY_SECTIONS.some(l => b.text.toLowerCase().startsWith(l.toLowerCase())));
    return blocks.slice(start + 1, next < 0 ? undefined : next);
  };
  const text = (label: string) => section(label).find(b => b.type === "paragraph")?.text;
  const heading = (label: string) => blocks[at(label)]?.text || label;
  const office = c.offices.find(o => o.city.toLowerCase().slice(0, 3) === page.slug.slice(0, 3)); // "vijyawada" page, "Vijayawada" office
  const network = c.originalPages.find(p => p.route === "network");
  const iconBlock = network?.blocks.find(b => b.type === "paragraph" && b.text.toLowerCase().slice(0, 3) === page.slug.slice(0, 3));
  const icon = iconBlock ? network?.media.find(m => m.at === iconBlock.id && m.layout === "icon")?.images[0] : undefined;
  const products = section("High-Performance Product Range").filter(b => b.type === "link").map(b => {
    const slug = b.href.replace(/^\/+|\/+$/g, "");
    const product = c.products.find(p => p.slug === slug);
    return { href: b.href, name: product?.name || b.text.split(" Series")[0] + " Series", image: product?.image, imageAlt: product?.imageAlt || "", text: b.text.replace(/^\S+ Series\s*/, "") };
  });
  const industries = section("Industries We Serve").filter(b => b.type === "paragraph").slice(1).map(b => b.text);
  const why = section("Why Citybond");
  const reasons = why.flatMap((b, i) => b.type === "heading" ? [{ title: b.text, text: why[i + 1]?.type === "paragraph" ? why[i + 1].text : "" }] : []);
  const faqBlocks = section("Frequently Asked Questions");
  const faqs = faqBlocks.flatMap((b, i) => b.type === "heading" ? [{ q: b.text, a: faqBlocks[i + 1]?.text || "" }] : []);
  // The closing city paragraph is one long block; split it into short paragraphs of three sentences.
  const story = faqBlocks.filter((b, i) => b.type === "paragraph" && faqBlocks[i - 1]?.type !== "heading").flatMap(b => {
    const sentences = b.text.match(/[^.!?]+[.!?]+(\s+|$)/g) || [b.text];
    return Array.from({ length: Math.ceil(sentences.length / 3) }, (_, i) => sentences.slice(i * 3, i * 3 + 3).join("").trim());
  });
  const cityName = office?.city || page.slug.replace(/^./, ch => ch.toUpperCase());
  // FAQ accordion keeps exactly one answer open; the closing city paragraph starts collapsed.
  const [storyOpen, setStoryOpen] = useState(false);
  return (
    <div className="city-page">
      <section className="wrap city-hero">
        <div className="city-hero-copy">
          <p className="eyebrow">{u.cityEyebrow} · {office?.state || cityName}</p>
          <h1>{original.title || page.title}</h1>
          <p className="city-lead">{firstSentence(original.description || page.description)}</p>
          <div className="city-actions">
            <Button href="/contact">{heading("Request a Call-back")}</Button>
            <Link className="city-outline" href="/catalogue-download">{heading("Download Latest Brochure")}<Arrow /></Link>
          </div>
        </div>
        <div className="city-hero-media">
          <Photo src={page.image} alt={page.imageAlt || `CityBond ACP facade in ${cityName}`} eager />
          {office && <div className="city-chip">
            {icon ? <img src={icon.image} alt="" /> : <i aria-hidden="true" />}
            <div><strong>{u.cityChipTitle.replace("{city}", cityName)}</strong>
              <a href={`tel:${office.phone.replaceAll(" ", "")}`}>{office.phone}</a></div>
          </div>}
        </div>
      </section>
      {at("CityBond: Reliable") >= 0 && <section className="wrap city-about">
        <h2>{heading("CityBond: Reliable")}</h2>
        <div>
          <p className="city-about-lead">{firstSentence(text("CityBond: Reliable"))}</p>
          <p className="city-about-rest">{(text("CityBond: Reliable") || "").slice(firstSentence(text("CityBond: Reliable")).length).trim()}</p>
        </div>
      </section>}
      {c.brands.length > 0 && at("Approved By Leading Brands") >= 0 && <section className="wrap city-brands">
        <div className="city-brands-head">
          <h2>{at("Trusted by Names") >= 0 ? heading("Trusted by Names") : heading("Approved By Leading Brands")}</h2>
        </div>
        <div className="city-brand-logos">{c.brands.map(b => <span key={b.name}>{b.image ? <Photo src={b.image} alt={b.imageAlt} /> : b.name}</span>)}</div>
      </section>}
      {products.length > 0 && <section className="wrap city-products">
        <div className="city-section-head"><h2>{heading("High-Performance Product Range")}</h2><p>{text("High-Performance Product Range")}</p></div>
        <div className="city-product-grid">{products.map(p => <Link key={p.href} href={p.href} className="city-product">
          {p.image && <Photo src={p.image} alt={p.imageAlt} />}
          <div><h3>{p.name}</h3><p>{p.text}</p><span className="city-product-link">{u.explore}<Arrow /></span></div>
        </Link>)}</div>
      </section>}
      <section className="city-band">
        <div className="wrap city-why">
          <div className="city-section-head">
            <h2>{heading("Why Citybond")}</h2>
            <p>{why.find(b => b.type === "paragraph")?.text}</p>
          </div>
          <ol className="city-reasons">{reasons.map((r, i) => <li key={r.title}><span>{String(i + 1).padStart(2, "0")}</span><h3>{r.title}</h3><p>{r.text}</p></li>)}</ol>
        </div>
      </section>
      {industries.length > 0 && <section className="city-industries" aria-label={heading("Industries We Serve")}>
        <div className="wrap">
          <p>{heading("Industries We Serve")}</p>
          <ul>{industries.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>}
      {faqs.length > 0 && <section className="wrap city-faq">
        <h2>{heading("Frequently Asked Questions")}</h2>
        <FaqList items={faqs} />
      </section>}
      {story.length > 0 && <section className="wrap city-story">
        <h2>{u.cityStoryTitle.replace("{city}", cityName)}</h2>
        {(() => {
          // Collapsed: the opening cut at a word near 280 characters, with Read more inline at the end of the text.
          const limit = 280;
          const full = story.join(" ");
          const fits = full.length <= limit;
          const cut = full.length > limit ? full.slice(0, full.lastIndexOf(" ", limit)).replace(/[\s,;:.]+$/, "") : full;
          const toggle = (label: string) => <> <button type="button" className="city-story-toggle" aria-expanded={storyOpen} aria-controls="city-story-text" onClick={() => setStoryOpen(open => !open)}>{label}</button></>;
          return <div className="city-story-text" id="city-story-text">
            {fits ? <p>{full}</p>
              : storyOpen ? story.map((t, i) => <p key={i}>{t}{i === story.length - 1 && toggle(u.cityStoryLess)}</p>)
              : <p>{cut}…{toggle(u.cityStoryMore)}</p>}
          </div>;
        })()}
      </section>}
      <ContactSection />
    </div>
  );
}
function GenericPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const original = useOriginalPage();
  if (ABOUT_PAGES.includes(page.slug)) return <AboutPage page={page} />;
  if (["lalit-mittal", "mohit-mittal"].includes(page.slug)) return <LeaderPage page={page} />;
  if (page.slug.startsWith("about") || page.slug === "awards") return <CompanyPage page={page} />;
  if (isCityPage(original)) return <CityPage page={page} />;
  if (["privacy", "terms"].includes(page.slug)) return <LegalPage page={page} />;
  if (/^[346]mm-acp-sheet$/.test(page.slug) || ["fire-retardent", "low-density-poly-ethylene", "exterior-facade", "interior-design", "brand-identity"].includes(page.slug)) return <MaterialInfoPage page={page} />;
  return (
    <>
      <Intro page={page} />
      {page.image && (
        <div className="wide-photo wrap">
          <Photo src={page.image} alt={page.imageAlt} eager />
        </div>
      )}
      <OriginalCopy />
      {!original && page.body.length > 0 && (
        <section className="wrap prose section">
          {page.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>
      )}
      {!original && page.blocks.length > 0 && (
        <section className="wrap block-grid section">
          {page.blocks.map((b, i) => (
            <article key={i} className="reveal">
              {b.image && <Photo src={b.image} alt={b.imageAlt} />}
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </article>
          ))}
        </section>
      )}
      {page.slug === "about/leadership" && (
        <section className="wrap team-grid section">
          {c.team.map((t) => (
            <article key={t.name}>
              {t.image ? (
                <Photo src={t.image} alt={t.imageAlt} />
              ) : (
                <div className="leader-initials" aria-hidden="true">
                  {t.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
              )}
              <h2>{t.name}</h2>
              <p className="eyebrow">{t.role}</p>
              <p>{t.description}</p>
            </article>
          ))}
        </section>
      )}
      {page.slug === "about/clientele" && (
        <div id="client">
          <Brands />
        </div>
      )}
      {page.slug.startsWith("about") && (
        <section className="wrap about-nav section">
          <p className="eyebrow">{c.ui.aboutLinks}</p>
          {c.pages
            .filter((p) => p.slug.startsWith("about") && p.slug !== page.slug)
            .map((p) => (
              <Link href={`/${p.slug}`} key={p.slug}>
                {p.eyebrow}
                <Arrow />
              </Link>
            ))}
        </section>
      )}
      {!["privacy", "terms"].includes(page.slug) && <ContactSection />}
    </>
  );
}
function SitemapPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const groups = new Map<string, { href: string; label: string }[]>([
    ["Explore", []], ["Products & collections", []], ["Applications", []],
    ["Planning tools & partners", []], ["Company", []], ["Our network", []],
    ["Projects", []], ["Resources", []], ["Legal", []],
  ]);
  const labels = new Map<string, string>();
  const categories = new Map<string, string>();
  const register = (route: string, label: string, category: string) => {
    const href = canonicalPath(route);
    labels.set(href, label);
    categories.set(href, category);
  };
  c.pages.forEach(p => {
    const category = p.slug.startsWith("about") || ["awards", "lalit-mittal", "mohit-mittal", "careers"].includes(p.slug) ? "Company"
      : ["privacy", "terms"].includes(p.slug) ? "Legal"
      : ["products", "collections", "3mm-acp-sheet", "4mm-acp-sheet", "6mm-acp-sheet", "fire-retardent", "low-density-poly-ethylene"].includes(p.slug) ? "Products & collections"
      : ["exterior-facade", "interior-design", "brand-identity"].includes(p.slug) ? "Applications"
      : ["visualiser", "visualizer", "product-finder", "samples", "become-a-dealer"].includes(p.slug) ? "Planning tools & partners"
      : p.slug === "resources" ? "Resources" : p.slug === "projects" ? "Projects" : p.slug === "network" ? "Our network" : "Explore";
    register(p.slug, p.title, category);
  });
  c.products.forEach(p => register(`products/${p.slug}`, p.name, "Products & collections"));
  c.projects.forEach(p => register(`projects/${p.slug}`, p.name, "Projects"));
  c.resources.forEach(r => register(`resources/${r.slug}`, r.title, "Resources"));
  c.roles.forEach(r => register(`for/${r.id}`, r.label, "Planning tools & partners"));
  c.blogs.forEach(b => register(`blog/${b.kind === "story" ? "web-stories/" : ""}${b.slug}`, b.title, "Resources"));
  c.originalPages.find(p => p.route === "site-map")?.blocks.forEach(block => {
    if (block.type === "link" && block.href && block.href !== "/sitemap.html") labels.set(canonicalPath(block.href.replace(/^\/+|\/+$/g, "")), block.text);
  });
  c.site.nav.forEach(item => {
    (item.children || []).forEach(link => {
      const href = canonicalPath(link.href.replace(/^\/+|\/+$/g, ""));
      labels.set(href, link.label);
      if (item.href === "/network") categories.set(href, "Our network");
    });
  });
  labels.set("/", "Home");
  labels.set("/collections", "Collections");
  labels.set("/blog/", "Blog");
  categories.set("/blog/", "Resources");
  sitemapPaths(c).forEach(href => groups.get(categories.get(href) || "Explore")!.push({ href, label: labels.get(href) || href }));
  return <div className="sitemap-page">
    <Intro page={page} />
    <div className="sitemap-original"><OriginalCopy /></div>
    <details className="wrap sitemap-additional"><summary>All pages, articles & archives</summary>
    <nav className="sitemap-groups" aria-label="All website pages">
      {[...groups].filter(([, links]) => links.length).map(([title, links]) => <section key={title}>
        <h2>{title}</h2>
        <ul>{links.map(link => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul>
      </section>)}
    </nav></details>
  </div>;
}
/** A styled dropdown for the role being applied for: a button that opens a scrolling list (a listbox), with
 *  arrow keys, Home/End, Enter and Escape, so it stays usable however many roles are open. */
function RolePicker({ label, value, options, onChange }: { label: string; value: string; options: { value: string; title: string; note?: string }[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const selected = Math.max(0, options.findIndex(o => o.value === value));
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    list.current?.focus();
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  useEffect(() => { if (open) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active, open]);
  const show = () => { setActive(selected); setOpen(true); };
  const choose = (i: number) => { onChange(options[i].value); setOpen(false); button.current?.focus(); };
  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => setActive(a => Math.min(options.length - 1, a + 1)),
      ArrowUp: () => setActive(a => Math.max(0, a - 1)),
      Home: () => setActive(0),
      End: () => setActive(options.length - 1),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => { setOpen(false); button.current?.focus(); },
      Tab: () => setOpen(false),
    };
    if (!keys[e.key]) return;
    if (e.key !== "Tab") e.preventDefault();
    keys[e.key]();
  };
  const current = options[selected];
  return <div className={`role-picker${open ? " is-open" : ""}`} ref={box}>
    <span className="role-picker-label" id={`${id}-label`}>{label}</span>
    <button type="button" ref={button} className="role-picker-button" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-label ${id}-value`}
      onClick={() => open ? setOpen(false) : show()}
      onKeyDown={e => { if (["ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); show(); } }}>
      <span id={`${id}-value`}><strong>{current?.title}</strong>{current?.note && <small>{current.note}</small>}</span>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </button>
    <ul ref={list} className="role-picker-list" role="listbox" tabIndex={-1} aria-labelledby={`${id}-label`} hidden={!open}
      aria-activedescendant={open ? `${id}-option-${active}` : undefined} onKeyDown={onListKey}>
      {options.map((o, i) => <li key={o.value || "general"} id={`${id}-option-${i}`} data-index={i} role="option" aria-selected={i === selected}
        className={i === active ? "is-active" : ""} onPointerEnter={() => setActive(i)} onClick={() => choose(i)}>
        <span><strong>{o.title}</strong>{o.note && <small>{o.note}</small>}</span>
        {i === selected && <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>}
      </li>)}
    </ul>
  </div>;
}
/** Become a dealer: About-style hero with the showroom photo, the network in numbers, dealers' own stories, then the
 *  call-back form beside the head office details. */
function DealerPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const blocks = original?.blocks || [];
  const lead = blocks.find(b => b.type === "paragraph");
  const photo = original?.media.find(m => m.at === lead?.id && m.layout !== "avatar")?.images[0];
  const storiesAt = blocks.findIndex(b => b.type === "heading" && /stor/i.test(b.text));
  const formAt = blocks.findIndex(b => b.type === "heading" && /call/i.test(b.text));
  const stories = (storiesAt >= 0 ? blocks.slice(storiesAt + 1, formAt > storiesAt ? formAt : undefined) : [])
    .filter(b => b.type === "paragraph")
    .reduce<{ quote: string; who?: string; avatar?: string }[]>((list, b) => {
      const avatar = original?.media.find(m => m.at === b.id && m.layout === "avatar")?.images[0]?.image;
      if (b.text.length > 90) list.push({ quote: b.text, avatar });
      else if (list.length) list[list.length - 1].who = b.text;
      return list;
    }, []);
  const facts = (u.dealerFacts || "").split("|").map(f => f.split("::").map(t => t.trim())).filter(f => f[0] && f[1]);
  return <div className="company-page about-page dealer-page">
    <section className={`wrap about-hero${photo || page.image ? "" : " no-photo"}`}>
      <div>
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{original?.title || page.title}</h1>
        {(original?.description || page.description) && <p className="about-intro">{original?.description || page.description}</p>}
        {lead && <div className="about-hero-lead"><ClampedText paras={[lead.text]} limit={260} /></div>}
        <div className="product-hero-actions">
          <a className="company-leader-more product-cta" href="#dealer-form">{formAt >= 0 ? blocks[formAt].text : u.contact}<span className="card-arrow"><CardArrow /></span></a>
          <Link className="product-text-link" href="/products">{u.dealerExplore}<span aria-hidden="true">→</span></Link>
        </div>
      </div>
      {(photo || page.image) && <Photo src={photo?.image || page.image} alt={photo?.imageAlt || page.imageAlt} eager />}
    </section>
    {facts.length > 0 && <dl className="wrap soffit-facts dealer-facts">{facts.map(([value, label]) => <div key={label}><dt>{value}</dt><dd>{label}</dd></div>)}</dl>}
    {stories.length > 0 && <section className="wrap about-stories no-photo careers-stories dealer-stories">
      <div>
        <h2>{blocks[storiesAt].text}</h2>
        <div className="careers-story-grid">{stories.map(st => { const [name, ...rest] = (st.who || "").split(","); return <figure key={st.quote}>
          <span aria-hidden="true">“</span>
          <blockquote>{st.quote}</blockquote>
          {st.who && <figcaption>{st.avatar && <img src={st.avatar} alt="" loading="lazy" />}<span><strong>{name.trim()}</strong>{rest.join(",").trim()}</span></figcaption>}
        </figure>; })}</div>
      </div>
    </section>}
    <section className="wrap careers-apply-section dealer-form" id="dealer-form">
      <div className="careers-apply-copy">
        <h2>{formAt >= 0 ? blocks[formAt].text : u.contact}</h2>
        {blocks[formAt + 1]?.type === "paragraph" && <p>{blocks[formAt + 1].text}</p>}
        {page.image && <Photo src={page.image} alt={page.imageAlt} />}
        <dl className="dealer-contact">
          <div><dt>{u.headOffice}</dt><dd>{c.site.address}</dd></div>
          <div><dt>{u.dealerCall}</dt><dd><a href={`tel:${c.site.phone.replaceAll(" ", "")}`}>{c.site.phone}</a> · <a href={`mailto:${c.site.email}`}>{c.site.email}</a></dd></div>
        </dl>
      </div>
      <EnquiryForm c={c} type="dealer" />
    </section>
  </div>;
}
/** Careers: an About-style hero, the open roles (from the portal's Careers tab) as rows that open to show the
 *  role, colleagues' stories, then the application form, which records the role being applied for. */
function CareersPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const blocks = original?.blocks || [];
  const storiesAt = blocks.findIndex(b => b.type === "heading" && /stor/i.test(b.text));
  const openingsAt = blocks.findIndex(b => b.type === "heading" && /opening/i.test(b.text));
  const lead = blocks.find(b => b.type === "paragraph");
  const photo = original?.media.find(m => m.at === lead?.id)?.images[0];
  const stories = (storiesAt >= 0 ? blocks.slice(storiesAt + 1, openingsAt > storiesAt ? openingsAt : undefined) : [])
    .filter(b => b.type === "paragraph")
    .reduce<{ quote: string; name?: string; role?: string }[]>((list, b) => {
      if (b.text.length > 90) list.push({ quote: b.text });
      else if (list.length) { const words = b.text.trim().split(/\s+/); list[list.length - 1].name = words.slice(0, 2).join(" "); list[list.length - 1].role = words.slice(2).join(" "); }
      return list;
    }, []);
  const jobs = c.jobs.filter(job => job.status === "open");
  const [open, setOpen] = useState<string | null>(null);
  const [position, setPosition] = useState("");
  const apply = (title: string) => {
    setPosition(title);
    document.getElementById("apply")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const positions = (n: number) => n === 1 ? u.careerPositionOne : (u.careerPositionMany || "").replace("{n}", String(n));
  return <div className="company-page about-page careers-page">
    <section className={`wrap about-hero${photo || page.image ? "" : " no-photo"}`}>
      <div>
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{original?.title || page.title}</h1>
        {(original?.description || page.description) && <p className="about-intro">{original?.description || page.description}</p>}
        {lead && <div className="about-hero-lead"><ClampedText paras={[lead.text]} limit={260} /></div>}
      </div>
      {(photo || page.image) && <Photo src={photo?.image || page.image} alt={photo?.imageAlt || page.imageAlt} eager />}
    </section>
    <section className="wrap careers-openings" id="openings">
      <div className="careers-head">
        <h2>{openingsAt >= 0 ? blocks[openingsAt].text : u.careerApplyTitle}<span>{jobs.length}</span></h2>
        <p>{jobs.length ? u.careerOpeningsNote : u.careerNoOpenings}</p>
      </div>
      {jobs.length > 0 && <ol className="careers-jobs">{jobs.map((job, index) => {
        const expanded = open === job.slug;
        return <li key={job.slug} className={expanded ? "is-open" : ""}>
          <div className="careers-job-head">
            <button type="button" className="careers-job-toggle" aria-expanded={expanded} aria-controls={`job-${job.slug}`} onClick={() => setOpen(expanded ? null : job.slug)}>
              <span className="careers-job-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="careers-job-name">
                {job.department && <span className="careers-job-department">{job.department}</span>}
                <span className="careers-job-title">{job.title}</span>
              </span>
              <span className="careers-job-meta">
                {job.location && <span><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>{job.location}</span>}
                {job.experience && <span>{job.experience}</span>}
                {job.employment && <span>{job.employment}</span>}
                <span>{positions(job.openings)}</span>
              </span>
              <span className="careers-job-more">{expanded ? u.careerHideRole : u.careerViewRole}<span className="careers-job-plus" aria-hidden="true" /></span>
            </button>
          </div>
          <div className="careers-job-body" id={`job-${job.slug}`} role="region" aria-label={job.title} inert={!expanded}>
            <div>
              {job.summary && <p className="careers-job-summary">{job.summary}</p>}
              <div className="careers-job-lists">
                {job.responsibilities.filter(Boolean).length > 0 && <div><h3>{u.careerResponsibilities}</h3><ul>{job.responsibilities.filter(Boolean).map(r => <li key={r}>{r}</li>)}</ul></div>}
                {job.requirements.filter(Boolean).length > 0 && <div><h3>{u.careerRequirements}</h3><ul>{job.requirements.filter(Boolean).map(r => <li key={r}>{r}</li>)}</ul></div>}
              </div>
              <button type="button" className="company-leader-more careers-apply" onClick={() => apply(job.title)}>{u.careerApply}<span className="card-arrow"><CardArrow /></span></button>
            </div>
          </div>
        </li>;
      })}</ol>}
    </section>
    {stories.length > 0 && <section className="wrap about-stories no-photo careers-stories">
      <div>
        <h2>{blocks[storiesAt].text}</h2>
        <div className="careers-story-grid">{stories.map(st => <figure key={st.quote}>
          <span aria-hidden="true">“</span>
          <blockquote>{st.quote}</blockquote>
          {st.name && <figcaption><strong>{st.name}</strong>{st.role}</figcaption>}
        </figure>)}</div>
      </div>
    </section>}
    <section className="wrap careers-apply-section" id="apply">
      <div className="careers-apply-copy">
        <h2>{u.careerApplyTitle}</h2>
        <p>{u.careerApplyText}</p>
        <RolePicker label={u.careerApplyingFor} value={position} onChange={setPosition}
          options={[{ value: "", title: u.careerGeneral, note: u.careerGeneralNote }, ...jobs.map(job => ({ value: job.title, title: job.title, note: [job.location, job.experience].filter(Boolean).join(" · ") }))]} />
        <p className="careers-email">{u.careerEmailLabel} <a href={`mailto:${u.careerEmail}`}>{u.careerEmail}</a></p>
      </div>
      <EnquiryForm c={c} type="career" context={{ position: position || u.careerGeneral }} />
    </section>
  </div>;
}
function ContactPage({
  page,
  type,
  product,
  message = "",
}: {
  page: ContentPage;
  type: "contact" | "dealer" | "sample" | "career";
  product?: string;
  message?: string;
}) {
  const c = useContent();
  const original = useOriginalPage();
  if (type === "contact" && original) {
    // The portal may change the words or insert blocks. Bind structure to the
    // imported section IDs, as the homepage does, rather than editable text.
    const messageIndex = original.blocks.findIndex(block => block.id === "original-0007");
    const presenceIndex = original.blocks.findIndex(block => block.id === "original-0009");
    if (messageIndex >= 0 && presenceIndex > messageIndex) return <div className="planning-page contact-page">
      <Intro page={page} />
      <section className="wrap contact-main">
        <div className="original-copy contact-offices">
          {original.blocks.slice(0, messageIndex).map(block => {
            const parts = block.text.split(/(\+91[\d ]{10,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g);
            return block.type === "paragraph" && parts.length > 1 ? <p className="contact-direct" key={block.id}>{parts.map((part, index) => part.startsWith("+91") ? <a key={index} href={`tel:${part.replaceAll(" ", "")}`}>{part.trim()}</a> : part.includes("@") ? <a key={index} href={`mailto:${part}`}>{part}</a> : <span key={index}>{part}</span>)}</p> : <OriginalBlocks key={block.id} blocks={[block]} title={page.title} />;
          })}
          {page.image && <Photo src={page.image} alt={page.imageAlt} />}
        </div>
        <div className="contact-form-area">
          <h2>{original.blocks[messageIndex].text}</h2>
          {original.blocks.slice(messageIndex + 1, presenceIndex).map(block => <p key={block.id}>{block.text}</p>)}
          <EnquiryForm c={c} type="contact" product={product} message={message} />
        </div>
      </section>
      <CitiesWeServe title={original.blocks[presenceIndex].text} />
    </div>;
  }
  return (
    <div className={type === "sample" ? "planning-page samples-page" : "planning-page company-form-page"}>
      <Intro page={page} />
      <OriginalCopy />
      <section className="wrap enquiry-layout section no-top">
        <div className="contact-details">
          <Photo src={page.image} alt={page.imageAlt} />
          {type === "career" ? (
            <>
              <p>{c.ui.careerNote}</p>
              <a href={`mailto:${c.ui.careerEmail}`}>{c.ui.careerEmail}</a>
            </>
          ) : (
            <>
              <p className="eyebrow">{c.ui.headOffice}</p>
              <p>{c.site.address}</p>
              <a href={`tel:${c.site.phone.replaceAll(" ", "")}`}>
                {c.site.phone}
              </a>
              <a href={`mailto:${c.site.email}`}>{c.site.email}</a>
              <p className="eyebrow">{c.ui.factory}</p>
              <p>{c.ui.factoryAddress}</p>
            </>
          )}
        </div>
        <EnquiryForm c={c} type={type} product={product} message={message} />
      </section>
    </div>
  );
}
export function Website({
  content,
  route,
  preview = false,
  product,
  blogView,
  requestPath,
  catalogueThicknesses,
  journeyRole = "",
  exploreHome = false,
  enquiryProject,
}: {
  content: SiteContent;
  catalogueThicknesses?: Record<string, number[]>;
  journeyRole?: string;
  exploreHome?: boolean;
  enquiryProject?: string;
  route: string;
  preview?: boolean;
  product?: string;
  blogView?: BlogView;
  requestPath?: string;
}) {
  usePageScroll(requestPath || route);
  const homeExplore = useHomeExplore(exploreHome);
  useInnerMotion(route, content);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.06 },
    );
    document.querySelectorAll(".reveal").forEach((el) => {
      if (
        el.getBoundingClientRect().top > innerHeight &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        el.classList.add("will-reveal");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, [route, content]);
  const c = content;
  const original = c.originalPages.find((p) => p.route === route);
  const p = c.pages.find((p) => p.slug === route);
  let body: ReactNode = null;
  if (blogView) body = <Blog view={blogView} c={c} preview={preview} />;
  else if (!route) body = <Landing exploreHome={homeExplore.expanded} onExplore={homeExplore.explore} />;
  else if (route.startsWith("for/"))
    body = <AudiencePage role={c.roles.find((r) => r.id === route.split("/")[1])!} />;
  else if (route === "products" || route === "collections")
    body = <Products collections={route === "collections"} thicknessByProduct={catalogueThicknesses} />;
  else if (route.startsWith("products/"))
    body = (
      route === "products/metacity"
        ? <MetacityDetail product={c.products.find(product => product.slug === "metacity")!} />
        : route === "products/soffit-panels"
        ? <SoffitDetail product={c.products.find(product => product.slug === "soffit-panels")!} />
        : (() => { const product = c.products.find(product => product.slug === route.split("/")[1])!;
            return product.designs?.items.some(d => d.drawing) ? <LouverDetail p={product} /> : product.designs?.items.some(d => d.facadeImage) ? <PanelDetail p={product} /> : product.designs || product.story ? <CatalogueDetail p={product} /> : <ProductDetail p={product} />; })()
    );
  else if (route === "projects") body = <Projects />;
  else if (route.startsWith("projects/"))
    body = (
      <ProjectDetail
        p={c.projects.find((p) => p.slug === route.split("/")[1])!}
      />
    );
  else if (route === "resources") body = <Resources />;
  else if (route.startsWith("resources/"))
    body = (
      <ResourceDetail
        r={c.resources.find((r) => r.slug === route.split("/")[1])!}
      />
    );
  else if (route === "network") body = <NetworkEditorial />;
  else if (route === "site-map") body = <SitemapPage page={p!} />;
  else if (route === "visualiser") body = <Visualiser />;
  else if (route === "visualizer") body = <VisualizerPage page={p!} />;
  else if (route === "product-finder") body = <Quiz />;
  else if (route === "careers" && p) body = <CareersPage page={p} />;
  else if (route === "become-a-dealer" && p) body = <DealerPage page={p} />;
  else if (["contact", "samples"].includes(route))
    body = (
      <ContactPage
        page={p!}
        message={enquiryProject ? `${c.ui.projectEnquiry}: ${c.projects.find(project => project.slug === enquiryProject)?.name || ""}` : ""}
        type={
          route === "become-a-dealer"
            ? "dealer"
            : route === "samples"
              ? "sample"
              : route === "careers"
                ? "career"
                : "contact"
        }
        product={product}
      />
    );
  else if (p) body = <GenericPage page={p} />;
  return (
    <JourneyRoleContext.Provider value={journeyRole}>
    <DraftPreviewContext.Provider value={preview}>
    <Context.Provider value={c}>
      <OriginalPageContext.Provider value={original}>
        <div className="site-shell">
          {preview && (
            <div className="preview-banner">
              {c.ui.preview}
              <a href={`/${route}`}>{c.ui.exitPreview}</a>
            </div>
          )}
          <Header />
          <main id="main">{body}</main>
          {(route !== "" || homeExplore.expanded) && <Footer />}
        </div>
      </OriginalPageContext.Provider>
    </Context.Provider>
    </DraftPreviewContext.Provider>
    </JourneyRoleContext.Provider>
  );
}
function VisualizerPage({ page }: { page: ContentPage }) {
  const c = useContent();
  const u = c.ui;
  return (
    <div className="visualizer-page">
      <section className="wrap viz-hero">
        <div className="viz-hero-copy">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p className="viz-hero-description">{page.description}</p>
        </div>
        {/* Before/after example. Placeholder images for now; swap in a real visualizer result in the portal. */}
        {u.visualizerCompareBeforeImage && u.visualizerCompareAfterImage && <CompareSlider before={{ image: u.visualizerCompareBeforeImage, imageAlt: u.visualizerCompareBeforeAlt }} after={{ image: u.visualizerCompareAfterImage, imageAlt: u.visualizerCompareAfterAlt }} beforeLabel={u.visualizerCompareBefore} afterLabel={u.visualizerCompareAfter} label={u.visualizerCompareLabel} />}
      </section>
      <section className="viz-stage-band" aria-label={u.visualizerEyebrow}>
        <div className="wrap">
          <WallVisualizer content={c} heading={false} />
        </div>
      </section>
      <section className="wrap viz-third-eye">
        <div className="viz-third-eye-copy">
          <p className="eyebrow">{u.visualizerThirdEyeEyebrow}</p>
          <h2>{u.visualizerThirdEyeTitle}</h2>
          <p>{u.visualizerThirdEyeText}</p>
          <Button href="/third-eye-view">{u.visualizerThirdEyeCta}</Button>
        </div>
        <div className="viz-third-eye-media">
          <Photo src="/assets/images/third-eye-view/3D%20Image.png" alt={u.visualizerThirdEyeImageAlt} />
          <Photo src="/assets/images/third-eye-view/actual%20projects.png" alt={u.visualizerThirdEyeActualAlt} />
        </div>
      </section>
    </div>
  );
}
/** The "Try the instant visualizer" card: a sample photo beside six CityBond finishes.
 *  Shared by Third Eye View and Resources. */
function VisualizerCard({ eyebrow }: { eyebrow: string }) {
  const c = useContent();
  const u = c.ui;
  // One finish from each of six collections.
  const finishSamples = c.products.flatMap(p => p.finishes.slice(0, 1).filter(f => f.image)).slice(0, 6);
  const media = <div className="viz-third-eye-media te-visualizer-media">
    <figure>
      <Photo src={u.visualizerSampleImage || "/stock/modern-residence.webp"} alt={u.thirdEyeVisualizerImageAlt} />
      <figcaption>{u.thirdEyeVisualizerPhotoLabel}</figcaption>
    </figure>
    <figure className="te-finish-grid">
      <div>{finishSamples.map(finish => <Photo key={finish.image} src={finish.image} alt={finish.name} />)}</div>
      <figcaption>{u.thirdEyeVisualizerFinishLabel}</figcaption>
    </figure>
  </div>;
  return <section className="wrap viz-third-eye te-visualizer-card">
    <div className="viz-third-eye-copy">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{u.visualizerPromoTitle}</h2>
      <p>{u.visualizerPromoText}</p>
      <Button href="/visualizer">{u.visualizerPromoCta}</Button>
    </div>
    {media}
  </section>;
}
/** Drag (or use arrow keys) to compare the Third Eye View 3D drawing with the finished project. */
function CompareSlider({ before, after, beforeLabel, afterLabel, label }: { before: { image: string; imageAlt: string }; after: { image: string; imageAlt: string }; beforeLabel: string; afterLabel: string; label: string }) {
  const [split, setSplit] = useState(50);
  const frame = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  // Hint that the slider moves: one slow sweep (50 → 30 → 70 → 50) the first time it is seen.
  useEffect(() => {
    const element = frame.current;
    if (!element || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now() + 500, duration = 2200;
      const step = (now: number) => {
        if (touched.current) return;
        const t = Math.max(0, Math.min(1, (now - start) / duration));
        setSplit(50 - 20 * Math.sin(t * Math.PI * 2) * (1 - t * .15));
        if (t < 1) raf = requestAnimationFrame(step); else setSplit(50);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: .5 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={frame} className="te-compare" onPointerDown={() => { touched.current = true; }} style={{ "--split": `${split}%` } as React.CSSProperties}>
    <img src={after.image} alt={after.imageAlt} />
    <img className="te-compare-before" src={before.image} alt={before.imageAlt} />
    <span className="te-compare-tag te-compare-tag-before">{beforeLabel}</span>
    <span className="te-compare-tag te-compare-tag-after">{afterLabel}</span>
    <span className="te-compare-handle" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6" /></svg></span>
    <input type="range" min={0} max={100} value={Math.round(split)} aria-label={label} onKeyDown={() => { touched.current = true; }} onChange={e => { touched.current = true; setSplit(Number(e.target.value)); }} />
  </div>;
}
// Numbered circles joined by a line that draws down from one step to the next once the list scrolls into view.
function StepTimeline({ steps }: { steps: { id: string; text: string }[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [armed, setArmed] = useState(false); // motion allowed: hide the steps until they play
  const [live, setLive] = useState(false);   // steps have played (once)
  const [done, setDone] = useState(false);   // last step filled while the list is on screen or scrolled past
  const [played, setPlayed] = useState(false); // first fill has happened
  useEffect(() => {
    const el = list.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      if (motion) setArmed(true); // the first callback runs straight away, before the list is reached
      if (entry.isIntersecting) { setLive(true); setDone(true); }
      // Scrolled back up so the list sits below the fold again: clear the fill. Scrolling on past it keeps it.
      else if (entry.boundingClientRect.top > 0) setDone(false);
    }, { rootMargin: "0px 0px -25% 0px" }); // start once the list is a quarter of the way up the screen
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // The first fill waits for the line to reach the last step; later ones are quick.
  useEffect(() => { if (done && !played) { const t = setTimeout(() => setPlayed(true), 2500); return () => clearTimeout(t); } }, [done, played]);
  const fillDelay = armed && !played ? `${((steps.length - 1) * .6 + .3).toFixed(1)}s` : "0s";
  return <ol ref={list} className={`te-steps${armed ? " is-armed" : ""}${live ? " is-live" : ""}${done ? " is-done" : ""}`} style={{ "--fill-delay": fillDelay } as React.CSSProperties}>
    {steps.map((step, i) => <li key={step.id} style={{ "--i": i } as React.CSSProperties}><span>{String(i + 1).padStart(2, "0")}</span><p>{step.text}</p></li>)}
  </ol>;
}
function Visualiser() {
  // Third Eye View: CityBond's in-house drawing service, kept separate from the instant visualizer.
  const c = useContent();
  const u = c.ui;
  const original = useOriginalPage();
  const page = c.pages.find((p) => p.slug === "visualiser")!;
  const blocks = original?.blocks || [];
  const stepsAt = blocks.findIndex(block => block.type === "heading" && /use our service/i.test(block.text));
  const uploadAt = blocks.findIndex(block => block.type === "heading" && /upload/i.test(block.text));
  const intro = blocks.slice(0, stepsAt >= 0 ? stepsAt : 2);
  const tagline = intro.find(block => block.type === "heading")?.text;
  const lead = intro.filter(block => block.type === "paragraph").map(block => block.text);
  const steps = stepsAt >= 0 ? blocks.slice(stepsAt + 1, uploadAt > stepsAt ? uploadAt : undefined).filter(block => block.type === "paragraph") : [];
  const comparison = original?.media.find(m => m.layout === "pair")?.images || [];
  const uploadTitle = uploadAt >= 0 ? blocks[uploadAt].text : u.file;
  return (
    <div className="third-eye-page">
      <section className="wrap te-hero">
        <div className="te-hero-copy">
          <h1>{page.title}</h1>
          {tagline && <p className="te-tagline">{tagline}</p>}
          {lead.map((text, i) => <p className="te-lead" key={i}>{text}</p>)}
          <Button href="#third-eye-request">{uploadTitle}</Button>
        </div>
        {comparison.length > 1 && <CompareSlider before={comparison[0]} after={comparison[1]} beforeLabel={u.thirdEyeCompareBefore} afterLabel={u.thirdEyeCompareAfter} label={u.thirdEyeCompareLabel} />}
      </section>
      <section className="te-request-band" id="third-eye-request">
        <div className="wrap te-request">
          <div className="te-request-copy">
            {steps.length > 0 && <>
              <h2>{blocks[stepsAt].text.replace(/:\s*$/, "")}</h2>
              <StepTimeline steps={steps} />
            </>}
            <p className="third-eye-note">{u.thirdEyeTurnaround}</p>
          </div>
          <div className="te-request-form">
            <h2>{uploadTitle}</h2>
            <EnquiryForm c={c} type="third-eye" />
          </div>
        </div>
      </section>
      <VisualizerCard eyebrow={u.thirdEyeVisualizerEyebrow} />
    </div>
  );
}

function Quiz() {
  const c = useContent();
  const u = c.ui;
  const page = c.pages.find((p) => p.slug === "product-finder")!;
  const [step, setStep] = useState(0);
  const [reference, setReference] = useState("");
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const stage = useRef<HTMLDivElement>(null);
  useSlideOnChange(stage, step);
  const questions = [
    { label: u.quizStepType, title: u.quizType, options: ["residential", "commercial"] },
    { label: u.quizStepUse, title: u.quizUse, options: ["exterior", "interior", "signage"] },
    { label: u.quizStepStyle, title: u.quizStyle, options: ["warm", "mineral", "metal", "colour"] },
  ];
  const families: Record<string, string[]> = {
    warm: ["Woodgrain"],
    mineral: ["Stone-inspired", "Expressive textures"],
    metal: ["Metallic"],
    colour: ["Colour"],
  };
  const matches = c.products
    .filter(
      (p) =>
        (families[answers[2]] || []).includes(p.collection) &&
        p.segments.includes((answers[0] || "residential") as "residential" | "commercial") &&
        (answers[1] !== "exterior" || p.slug !== "mirror-series"),
    )
    .slice(0, 3);
  // Choosing an option moves on to the next step after a beat, so the choice is seen first.
  const advance = useRef(0);
  useEffect(() => () => window.clearTimeout(advance.current), []);
  const choose = (o: string) => {
    setAnswers((a) => a.map((v, i) => (i === step ? o : v)));
    window.clearTimeout(advance.current);
    advance.current = window.setTimeout(() => setStep((s) => Math.min(3, s + 1)), 380);
  };
  const done = step >= 3;
  const restart = () => { setStep(0); setReference(""); setAnswers(["", "", ""]); };
  return (
    <div className="planning-page finder-page">
      <section className="wrap finder">
        <aside className="finder-side">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}{page.accent && <span>{page.accent}</span>}</h1>
          <p className="finder-intro">{page.description}</p>
          {/* The three steps with the answers so far; a finished step can be reopened. */}
          <ol className="finder-steps">
            {questions.map((q, i) => <li key={q.label} className={i === step && !reference ? "is-current" : answers[i] ? "is-done" : ""}>
              <button type="button" disabled={!answers[i] && i !== step || !!reference} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}>
                <span className="finder-step-mark" aria-hidden="true">{answers[i] && i !== step ? <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg> : String(i + 1).padStart(2, "0")}</span>
                <span><small>{q.label}</small><strong>{answers[i] ? u[answers[i]] : q.title}</strong></span>
              </button>
            </li>)}
          </ol>
        </aside>
        <div className="finder-stage" ref={stage}>
          {!done ? <>
            <div className="finder-progress" aria-hidden="true"><span style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
            <p className="finder-count">{u.step} {String(step + 1).padStart(2, "0")} <span>/ 03</span></p>
            <h2>{questions[step].title}</h2>
            <div className={`finder-options is-${questions[step].options.length}`} role="radiogroup" aria-label={questions[step].title}>
              {questions[step].options.map((o) => <button type="button" role="radio" key={o} aria-checked={answers[step] === o} onClick={() => choose(o)}>
                <span className="finder-option-photo">{u[`quizImage_${o}`] && <img src={u[`quizImage_${o}`]} alt="" loading="lazy" />}</span>
                <span className="finder-option-text"><strong>{u[o]}</strong>{u[`quizHint_${o}`] && <small>{u[`quizHint_${o}`]}</small>}</span>
                <span className="finder-option-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg></span>
              </button>)}
            </div>
            <div className="finder-actions">
              <button type="button" className="finder-back" disabled={step === 0} onClick={() => setStep((s) => s - 1)}><span className="finder-back-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5m6-6-6 6 6 6" /></svg></span>{u.previous}</button>
              <button type="button" className="company-leader-more finder-next" disabled={!answers[step]} onClick={() => setStep((s) => s + 1)}>{u.next}<span className="card-arrow"><CardArrow /></span></button>
            </div>
          </> : !reference ? <div className="finder-lead">
            <p className="finder-count">{u.quizReady}</p>
            <h2>{u.quizLeadTitle}</h2>
            <p className="finder-lead-text">{(matches.length === 1 ? u.quizMatchOne : u.quizMatchMany || "").replace("{n}", String(matches.length))} {u.quizLeadDescription}</p>
            <div className="finder-teaser" aria-hidden="true">{matches.map(p => <span key={p.slug}><img src={p.image} alt="" loading="lazy" /></span>)}</div>
            <EnquiryForm c={c} type="quiz" product={matches[0]?.slug} useCase={answers.map(answer => u[answer]).join(" / ")} context={{segment: answers[0], application: answers[1], finish: answers[2]}} onSuccess={setReference} />
            <button type="button" className="finder-back" onClick={() => setStep(2)}><span className="finder-back-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5m6-6-6 6 6 6" /></svg></span>{u.previous}</button>
          </div> : <div className="finder-results">
            <p role="status" className="finder-success"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>{u.success} <strong>{reference}</strong></p>
            <h2>{u.matches}</h2>
            <p className="finder-lead-text">{u.matchesDescription}</p>
            <div className="product-grid finder-grid">{matches.map((p) => <ProductCard p={p} key={p.slug} />)}</div>
            <button type="button" className="finder-back" onClick={restart}><span className="finder-back-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg></span>{u.restart}</button>
          </div>}
        </div>
      </section>
    </div>
  );
}
