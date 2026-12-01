"use client";

import Image from "next/image";
import Arrow from "./arrow";
import CarouselBar from "./carousel";
import FadeContent from "./fade-content";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { site, projects, type Project } from "@/content/site";

const domain = (url: string) => url.replace(/^https?:\/\//, "");

/**
 * Selected work as a bold index. Every project is a row; on a fine pointer the row under the mouse
 * floats its cover beside the cursor, and a click opens the project in a side panel.
 */
export default function Work() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState<Project | null>(null);
  const panel = useRef<HTMLDialogElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const position = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const track = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!open) return;
    const el = panel.current;
    const previousOverflow = document.body.style.overflow;
    el?.showModal();
    // A reopened panel keeps its old scroll, so every project starts from its title.
    if (el) el.scrollTop = 0;
    document.body.style.overflow = "hidden";
    return () => {
      el?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** The preview eases toward the pointer outside React, and the loop stops once it arrives. */
  function step() {
    const el = preview.current;
    const p = position.current;
    const t = target.current;
    p.x += (t.x - p.x) * 0.18;
    p.y += (t.y - p.y) * 0.18;
    if (el) el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    frame.current =
      Math.abs(t.x - p.x) + Math.abs(t.y - p.y) > 0.4 ? requestAnimationFrame(step) : 0;
  }

  function aim(event: PointerEvent<HTMLDivElement>, snap = false) {
    if (event.pointerType !== "mouse" || !preview.current) return;
    const list = event.currentTarget.getBoundingClientRect();
    const room = list.width - preview.current.offsetWidth;
    target.current = {
      x: Math.min(Math.max(event.clientX - list.left + 36, 0), room),
      y: event.clientY - list.top - preview.current.offsetHeight / 2,
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (snap || reduced) {
      position.current = { ...target.current };
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      step();
    } else if (!frame.current) {
      frame.current = requestAnimationFrame(step);
    }
  }

  function close() {
    setOpen(null);
  }

  return (
    <section className="work section-space" id="work" aria-labelledby="work-title">
      <FadeContent className="section-heading" stagger={0.1}>
        <p className="eyebrow">
          {site.work.label}
          <span className="count">({String(projects.length).padStart(2, "0")})</span>
        </p>
        <div>
          <h2 id="work-title">{site.work.title}</h2>
          <p className="section-description">{site.work.description}</p>
        </div>
      </FadeContent>

      <div
        className="work-list"
        onPointerEnter={(event) => aim(event, true)}
        onPointerMove={(event) => aim(event)}
        onPointerLeave={() => setHovered(null)}
      >
        <ol className="work-index" ref={track}>
          {projects.map((project, index) => (
            <FadeContent as="li" key={project.slug} delay={index * 0.06} effect="fade">
              <button
                className="work-row"
                aria-haspopup="dialog"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHovered(project.slug);
                }}
                onClick={() => setOpen(project)}
              >
                <span className="row-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="row-thumb" aria-hidden="true">
                  <Image src={project.images[0].src} alt="" fill sizes="96px" />
                </span>
                <span className="row-main">
                  <span className="row-title">{project.title}</span>
                  <span className="row-url">{domain(project.url)}</span>
                </span>
                <span className="row-summary">{project.summary}</span>
                <span className="row-kind">{project.kind}</span>
                <span className="row-year">{project.year}</span>
                <span className="row-arrow" aria-hidden="true">
                  <Arrow diagonal />
                </span>
              </button>
            </FadeContent>
          ))}
        </ol>
        <CarouselBar track={track} count={projects.length} label={site.ui.carousel} autoplay={3800} />
        <div
          className="work-preview"
          ref={preview}
          data-visible={hovered !== null}
          aria-hidden="true"
        >
          <span className="browser-bar">
            <i />
            <i />
            <i />
            <span>{domain(projects.find((p) => p.slug === hovered)?.url ?? "")}</span>
          </span>
          <span className="preview-shots">
            {projects.map((project) => (
              <span
                key={project.slug}
                className={project.slug === hovered ? "preview-shot active" : "preview-shot"}
              >
                <Image src={project.images[0].src} alt="" fill sizes="440px" />
              </span>
            ))}
          </span>
        </div>
      </div>

      <dialog
        ref={panel}
        className="work-panel"
        aria-labelledby="panel-title"
        onCancel={close}
        onClose={close}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {open && (
          <div className="panel-inner">
            <div className="panel-top">
              <span>
                {open.kind} · {open.year}
              </span>
              <button autoFocus onClick={close} aria-label={site.work.close}>
                ×
              </button>
            </div>
            <h2 id="panel-title">{open.title}</h2>
            <p className="panel-summary">{open.summary}</p>
            <a
              className="button-accent panel-live"
              href={open.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.work.live}
              <Arrow diagonal />
            </a>
            {open.images.map((image, index) => (
              <div key={image.src}>
                <figure className="panel-shot">
                  <span className="browser-bar">
                    <i />
                    <i />
                    <i />
                    <span>{domain(open.url)}</span>
                  </span>
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={1440}
                    height={900}
                    sizes="(max-width: 700px) 100vw, 620px"
                    priority={index === 0}
                  />
                </figure>
                {index === 0 && (
                  <div className="panel-copy">
                    <p>{open.description}</p>
                    <p className="panel-role">
                      <strong>{site.work.roleLabel}</strong>
                      {open.role.join(" / ")}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </dialog>
    </section>
  );
}
