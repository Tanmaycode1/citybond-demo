"use client";
/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import type { SiteContent } from "@/lib/cms/schema";
import type { OriginalPage } from "@/lib/cms/original-copy-schema";
import { homeCopySections, type HomeCopySection } from "@/lib/home-copy";
import { canonicalHref } from "@/lib/routes";
import { OriginalBlocks } from "./OriginalCopy";
import Link from "./SiteLink";
import { IndustryShow } from "./ScrollShows";

function Copy({ section }: { section: HomeCopySection }) {
  return (
    <div className="home-prose">
      <OriginalBlocks blocks={section.blocks} />
    </div>
  );
}
function Heading({ section }: { section: HomeCopySection }) {
  return section.heading ? <h2>{section.heading.text}</h2> : null;
}
function Action({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="text-link" href={href}>
      {children}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}

export function HomeContent({
  page,
  content: c,
  materials,
  projects,
  finder,
  visualizer,
}: {
  page: OriginalPage;
  content: SiteContent;
  materials: ReactNode;
  projects: ReactNode;
  finder: ReactNode;
  visualizer?: ReactNode;
}) {
  const groups = homeCopySections(page.blocks);
  // Keep the narrative intentional while rendering every editable block once.
  const order = [
    "projects",
    "products",
    "about",
    "benefits",
    "certifications",
    "industries",
    "brands",
    "stories",
    "brochure",
    "awards",
    "extra",
  ];
  const sorted = [...groups].sort(
    (a, b) => order.indexOf(a.kind) - order.indexOf(b.kind),
  );
  return (
    <div className="home-editorial" data-original-copy={page.route}>
      {sorted.map((s) => {
        if (s.kind === "about")
          return (
            <section className="home-about wrap" key={s.id}>
              <div className="home-about-image reveal">
                <img
                  src={c.home.aboutImage}
                  alt={c.home.aboutImageAlt}
                  loading="lazy"
                />
              </div>
              <div className="home-about-copy reveal">
                <p className="eyebrow">{c.site.tagline}</p>
                <Heading section={s} />
                <Copy section={s} />
                <Action href="/about">{c.ui.learn}</Action>
              </div>
              <div className="home-stats">
                {c.home.stats.map((stat) => (
                  <div key={stat.label}>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </section>
          );
        if (s.kind === "products")
          return (
            <div key={s.id}>
            <section className="home-collections">
              <div className="wrap">
                <div className="home-section-heading reveal">
                  <Heading section={s} />
                  <div className="home-prose">
                    <OriginalBlocks
                      blocks={s.blocks.filter((b) => b.type !== "link")}
                    />
                  </div>
                </div>
                <div className="home-collection-grid">
                  {s.blocks
                    .filter((b) => b.type === "link")
                    .map((b, i) => {
                      const product = c.products.find(
                        (p) => canonicalHref(`/products/${p.slug}`) === b.href,
                      );
                      const match = b.text.match(/^(.+? Series)\s+([\s\S]*)$/);
                      return (
                        <Link
                          className="home-collection reveal"
                          href={b.href || "/products"}
                          key={b.id}
                        >
                          <div className="home-collection-photo">
                            {product?.image && (
                              <img
                                src={product.image}
                                alt={product.imageAlt}
                                loading="lazy"
                              />
                            )}
                            <span className="collection-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                          </div>
                          <div className="home-collection-copy">
                            <span className="collection-arrow" aria-hidden="true">↗</span>
                            {match ? (
                              <>
                                <h3>{match[1]}</h3> <p>{match[2]}</p>
                              </>
                            ) : (
                              <h3>{b.text}</h3>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                </div>
              </div>
              {materials}
            </section>
            {visualizer}
            </div>
          );
        if (s.kind === "benefits") {
          // Heading and intro on the left; each reason as a row with an icon, a short title (portal: homeBenefitTitle1–3)
          // and the original sentence.
          const icons = [
            <svg key="a" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="18" rx="1" /><rect x="14" y="3" width="7" height="10" rx="1" /><path d="M14 17h7M14 21h7" /></svg>,
            <svg key="b" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>,
            <svg key="c" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="8" r="4.5" /><circle cx="16" cy="8" r="4.5" /><circle cx="12" cy="15" r="4.5" /></svg>,
          ];
          return (
            <section className="home-benefits home-why2" id="why-citybond" key={s.id}>
              <span className="home-why2-word" aria-hidden="true">CityBond</span>
              <div className="wrap">
                <div className="home-why2-head reveal">
                  <div>
                    <p className="eyebrow">{c.ui.homeBenefitEyebrow}</p>
                    <Heading section={s} />
                  </div>
                  <div className="home-prose"><OriginalBlocks blocks={s.blocks.slice(0, 1)} /></div>
                </div>
                <ol className="home-why2-cards">
                  {s.blocks.slice(1).map((b, i) => (
                    <li className="reveal" key={b.id} style={{ transitionDelay: `${i * 90}ms` }}>
                      <span className="home-why2-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                      <span className="home-why2-icon" aria-hidden="true">{icons[i % icons.length]}</span>
                      <h3>{c.ui[`homeBenefitTitle${i + 1}`]}</h3>
                      <p>{b.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          );
        }
        if (s.kind === "industries") {
          // Each industry has one of CityBond's own projects (portal: homeIndustryProjects, in list order); hovering or
          // focusing an industry fades its project in, as the audience picker does in the hero.
          const picks = (c.ui.homeIndustryProjects || "").split("|").map((x) => c.projects.find((p) => p.slug === x.trim()));
          const items = s.blocks.slice(1).map((b, i) => ({ block: b, project: picks[i] }));
          // One stock photo per industry (portal: homeIndustryImage1, 2, … in list order), shown as a scroll slideshow.
          const photos = items.map((_, i) => c.ui[`homeIndustryImage${i + 1}`]);
          return <IndustryShow key={s.id} heading={<Heading section={s} />} intro={<OriginalBlocks blocks={s.blocks.slice(0, 1)} />} items={items.map((it, i) => ({ name: it.block.text, image: photos[i] || c.home.image, alt: it.block.text }))} />;
        }
        if (s.kind === "projects")
          return (
            <section className="home-projects" key={s.id}>
              <div className="wrap home-section-heading home-projects-head reveal">
                <div>
                  <Heading section={s} />
                  {/* One line: the intro's first sentence ("CityBond has been building relationships and projects that last."). */}
                  <p className="home-projects-lead">{(s.blocks.find((b) => b.type === "paragraph")?.text || "").split(/(?<=\.)\s/)[0]}</p>
                </div>
                <Link href="/projects" className="company-leader-more home-projects-all">
                  {c.ui.projectAll}
                  <span className="card-arrow"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
                </Link>
              </div>
              {projects}
            </section>
          );
        if (s.kind === "brochure") {
          const cover = c.resources.find((r) => r.type === "catalogue");
          return (
            <section className="home-brochure home-feature wrap reveal" key={s.id}>
              <div className="home-feature-copy">
                <p className="eyebrow">{c.ui.homeBrochureEyebrow}</p>
                <Heading section={s} />
                <Copy section={s} />
                <Link href="/catalogue-download" className="company-leader-more home-brochure-cta">
                  {c.ui.homeBrochureCta}
                  <span className="card-arrow"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
                </Link>
              </div>
              {cover?.image && <Link href="/catalogue-download" className="home-feature-photo home-brochure-cover" tabIndex={-1} aria-hidden="true"><img src={cover.image} alt="" loading="lazy" /></Link>}
            </section>
          );
        }
        if (s.kind === "brands")
          return (
            <div key={s.id}>
            <section className="home-brands wrap reveal" key={s.id}>
              <Heading section={s} />
              <Copy section={s} />
              {/* The same sliding logo rows as the Clientele page. */}
              <div className="about-ticker about-logo-ticker home-logo-ticker">
                {[c.brands.slice(0, Math.ceil(c.brands.length / 2)), c.brands.slice(Math.ceil(c.brands.length / 2))].filter((row) => row.length).map((row, r) => (
                  <div className={`about-ticker-track${r ? " is-reverse" : ""}`} key={r}>
                    {[0, 1].map((copy) => (
                      <ul key={copy} aria-hidden={copy ? true : undefined}>
                        {row.map((b) => <li key={b.name}>{b.image ? <img src={b.image} alt={copy ? "" : b.imageAlt || b.name} /> : <span>{b.name}</span>}</li>)}
                      </ul>
                    ))}
                  </div>
                ))}
              </div>
            </section>
            {finder}
            </div>
          );
        if (s.kind === "stories") {
          // Same story layout as the Careers and Become a dealer pages: open quotes with a red mark, the person's
          // photo (from Testimonials, matched by first name), name in small capitals and their business below.
          const pairs = Array.from({ length: Math.ceil(s.blocks.length / 2) }, (_, i) => ({ quote: s.blocks[i * 2]?.text || "", who: s.blocks[i * 2 + 1]?.text || "" }));
          return (
            <section className="home-stories wrap about-stories no-photo careers-stories dealer-stories" key={s.id}>
              <div>
                <Heading section={s} />
                <div className="careers-story-grid">
                  {pairs.map((p) => {
                    const [name, ...rest] = p.who.split(",");
                    const first = name.trim().split(/\s+/)[0]?.toLowerCase();
                    const avatar = c.testimonials.find((t) => t.name.toLowerCase().startsWith(first))?.image;
                    return (
                      <figure key={p.quote}>
                        <span aria-hidden="true">“</span>
                        <blockquote>{p.quote}</blockquote>
                        {p.who && <figcaption>{avatar && <img src={avatar} alt="" loading="lazy" />}<span><strong>{name.trim()}</strong>{rest.join(",").trim()}</span></figcaption>}
                      </figure>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        }
        if (s.kind === "awards")
          return (
            <section className="home-awards home-feature is-flipped wrap reveal" key={s.id}>
              {c.ui.homeAwardsImage && <div className="home-feature-photo"><img src={c.ui.homeAwardsImage} alt={c.ui.homeAwardsImageAlt} loading="lazy" /></div>}
              <div className="home-feature-copy">
                <p className="eyebrow">{c.ui.homeAwardsEyebrow}</p>
                <Heading section={s} />
                <Copy section={s} />
                <Link href="/awards" className="company-leader-more home-brochure-cta">
                  {c.ui.homeAwardsCta}
                  <span className="card-arrow"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg></span>
                </Link>
              </div>
            </section>
          );
        if (s.kind === "certifications")
          return (
            <section className="home-certifications home-certified wrap reveal" key={s.id}>
              <div className="home-certified-head">
                <p className="eyebrow">{(s.heading?.text || "").replace(/:\s*$/, "")}</p>
                <h2>{c.ui.homeCertifiedTitle}</h2>
              </div>
              {/* The same sliding ticker as the Infrastructure page: each certifying body's logo with its name. */}
              <div className="about-ticker home-certified-ticker">
                <div className="about-ticker-track">
                  {[0, 1].map((copy) => (
                    <ul key={copy} aria-hidden={copy ? true : undefined}>
                      {(c.originalPages.find((p) => p.route === "about/infrastructure")?.media.find((m) => m.layout === "logos")?.images || []).map((l) => (
                        <li key={l.image}><img src={l.image} alt="" /><span>{l.imageAlt}</span></li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
              <Action href="/infrastructure">
                {c.pages.find((p) => p.slug === "about/infrastructure")
                  ?.title || c.ui.viewAll}
              </Action>
            </section>
          );
        return (
          <section className="home-extra wrap reveal" key={s.id}>
            <Heading section={s} />
            <Copy section={s} />
          </section>
        );
      })}
    </div>
  );
}
