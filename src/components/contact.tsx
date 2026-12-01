"use client";

import FadeContent from "./fade-content";
import { site } from "@/content/site";

type Props = {
  /** Opens the screenplay popup; passes the page it should rise from, if any. */
  onWrite: (from: DOMRect | null) => void;
};

/**
 * Section 7, the end of the page as the start of a script: "FADE IN:", the invitation, the
 * direct lines, and a blank screenplay page that opens the popup and rises out of the section.
 */
export default function Contact({ onWrite }: Props) {
  const s = site.screenplay;
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <FadeContent className="contact-copy" stagger={0.08}>
        <p className="contact-fade">{site.contact.fadeIn}</p>
        <h2 id="contact-title" className="preserve-lines">
          {site.contact.title}
        </h2>
        <p className="contact-lede">{site.contact.description}</p>
        <button className="contact-write" type="button" onClick={() => onWrite(null)}>
          <span className="contact-write-dot" aria-hidden="true" />
          {site.contact.write}
        </button>
        <dl className="contact-lines">
          <div>
            <dt>{site.contact.emailLabel}</dt>
            <dd>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </dd>
          </div>
          <div>
            <dt>{site.contact.phoneLabel}</dt>
            <dd>
              <a href={site.phone.href}>{site.phone.label}</a>
            </dd>
          </div>
        </dl>
      </FadeContent>

      <div className="contact-desk">
        <span className="contact-sheet" aria-hidden="true" />
        <button
          className="contact-page"
          type="button"
          aria-label={site.contact.openPage}
          onClick={(event) => onWrite(event.currentTarget.getBoundingClientRect())}
        >
          <span className="contact-page-inner" aria-hidden="true">
            <span className="contact-page-head">
              <span>{s.scene}</span>
              <span>roby.media</span>
            </span>
            <span className="contact-page-slug">{s.slug}</span>
            <span className="contact-page-action">
              <span className="contact-gap" /> {s.afterName} <span className="contact-gap short" />.
            </span>
            <span className="contact-page-cue">{s.cueFallback}</span>
            <span className="contact-page-paren">{s.parenthetical}</span>
            <span className="contact-page-line">
              <span className="contact-caret" />
            </span>
            <span className="contact-page-cut">{s.transition}</span>
          </span>
        </button>
      </div>
    </section>
  );
}
