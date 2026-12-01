"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Arrow from "./arrow";
import FadeContent from "./fade-content";
import { site, showcase } from "@/content/site";

const COLUMNS = 5; // CSS shows 3 of them on phones.
const PER_COLUMN = 4;

/** Deal the showcase into columns, repeating it when there aren't enough pieces to fill the wall. */
function buildColumns() {
  const columns: { key: string; item: (typeof showcase)[number] }[][] = Array.from(
    { length: COLUMNS },
    () => [],
  );
  if (showcase.length === 0) return columns;
  for (let i = 0; i < COLUMNS * PER_COLUMN; i++) {
    columns[i % COLUMNS].push({ key: `${i}`, item: showcase[i % showcase.length] });
  }
  return columns;
}

/**
 * "Nu ți-ai găsit ideea?": a wall of our work behind one question and a link to /portofoliu.
 * The columns drift against the scroll with a CSS scroll-driven animation, so there is no JS
 * per frame. Video loops play only while the section is on screen and never with reduced motion.
 */
export default function MoreWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const columns = buildColumns();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const videos = Array.from(section.querySelectorAll("video"));
    if (videos.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      for (const video of videos) {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="more" id="more" aria-labelledby="more-title">
      <div className="more-wall" aria-hidden="true">
        {columns.map((column, index) => (
          <div className="more-column" key={index}>
            {column.map(({ key, item }) => (
              <div className="more-tile" key={key}>
                {item.type === "video" ? (
                  <video
                    src={item.src}
                    poster={item.poster}
                    muted
                    loop
                    playsInline
                    preload="none"
                  />
                ) : (
                  <Image src={item.src} alt="" fill sizes="(max-width: 700px) 34vw, 22vw" />
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <FadeContent className="more-copy" stagger={0.1}>
        <p className="eyebrow">{site.more.label}</p>
        <h2 id="more-title">{site.more.title}</h2>
        <p>{site.more.description}</p>
        <Link className="button-accent" href="/portofoliu">
          {site.more.cta}
          <Arrow diagonal />
        </Link>
      </FadeContent>
    </section>
  );
}
