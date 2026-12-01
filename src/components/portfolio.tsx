"use client";

import Image from "next/image";
import Arrow from "./arrow";
import Contact from "./contact";
import HeroFilm from "./hero-film";
import MoreWork from "./more-work";
import Process from "./process";
import Screenplay from "./screenplay";
import Services from "./services";
import Solutions from "./solutions";
import Work from "./work";
import { useState } from "react";
import { site } from "@/content/site";

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  // The contact screenplay: every "talk to us" on the page opens it.
  const [script, setScript] = useState<{ open: boolean; from: DOMRect | null }>({
    open: false,
    from: null,
  });
  const openScript = (from: DOMRect | null = null) => setScript({ open: true, from });

  return (
    <>
      <a className="skip-link" href="#main">
        {site.ui.skipLink}
      </a>
      <header className="header" id="top">
        <a href="#top" className="wordmark" aria-label={`${site.name}, ${site.ui.home}`}>
          <Image src="/logo.svg" alt="" width={600} height={134} priority />
        </a>
        <nav className="desktop-nav" aria-label={site.ui.mainNavigation}>
          {site.navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <button className="header-contact button-accent" type="button" onClick={() => openScript()}>
          {site.contact.cta}
        </button>
        <button
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? site.ui.closeMenu : site.ui.menu}
          <span>{menuOpen ? "−" : "+"}</span>
        </button>
        {menuOpen && (
          <nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label={site.ui.mobileNavigation}
          >
            {[
              ...site.navigation,
              { label: site.contact.cta, href: "#contact" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
                <Arrow diagonal />
              </a>
            ))}
          </nav>
        )}
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <HeroFilm />
          <div className="hero-stage">
            <h1 id="hero-title">
              <span className="hero-lead">
                {site.hero.headline.lead.map((line) => (
                  <span key={line}>{line} </span>
                ))}
              </span>
              <span className="hero-tail">
                {site.hero.headline.tail}{" "}
                <span className="hero-selected">
                  {site.hero.headline.selected}
                  <i aria-hidden="true" />
                  <i aria-hidden="true" />
                  <i aria-hidden="true" />
                  <i aria-hidden="true" />
                </span>
              </span>
            </h1>
          </div>
        </section>

        <Work />

        <Services />

        <Solutions />

        <MoreWork />

        <Process />

        <Contact onWrite={openScript} />
      </main>
      <Screenplay open={script.open} from={script.from} onClose={() => setScript({ open: false, from: null })} />
      <footer className="footer">
        <p>
          © {site.footer.year} {site.name}. {site.footer.copyright}
        </p>
        <p>{site.footer.description}</p>
        <a href="#top">
          {site.footer.backToTop}
          <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </>
  );
}
