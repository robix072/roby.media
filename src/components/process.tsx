"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import CarouselBar from "./carousel";
import FadeContent from "./fade-content";
import { site, process } from "@/content/site";
import type { ProcessIcon } from "@/content/types";

type Phase = "done" | "armed" | "played";

/** Line icons (shapes after Lucide, ISC). pathLength="1" lets CSS draw every stroke the same way. */
const ICONS: Record<ProcessIcon, ReactNode> = {
  talk: (
    <>
      <path pathLength={1} d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" />
      <path pathLength={1} d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
    </>
  ),
  preview: (
    <>
      <rect pathLength={1} x="2" y="3" width="20" height="14" rx="2" />
      <path pathLength={1} d="M10 7.5v5l4-2.5z" />
      <path pathLength={1} d="M12 17v4M8 21h8" />
    </>
  ),
  offer: (
    <>
      <path pathLength={1} d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" />
      <path pathLength={1} d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path pathLength={1} d="M8 13h8M8 17h5" />
    </>
  ),
  deal: (
    <>
      <path pathLength={1} d="m11 17 2 2a1 1 0 1 0 3-3" />
      <path
        pathLength={1}
        d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"
      />
      <path pathLength={1} d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8" />
    </>
  ),
};

/** Dust in the beam: fixed positions, so server and client render the same thing. */
const DUST = Array.from({ length: 18 }, (_, i) => {
  const r = (n: number) => ((Math.sin((i + 1) * n) + 1) / 2) % 1;
  return {
    left: `${8 + r(12.9898) * 84}%`,
    top: `${30 + r(78.233) * 40}%`,
    size: `${2 + Math.round(r(37.719) * 3)}px`,
    duration: `${9 + r(4.581) * 9}s`,
    delay: `${-r(91.13) * 18}s`,
    dx: `${-40 + r(23.17) * 120}px`,
    dy: `${-70 + r(57.3) * 60}px`,
  };
});

/**
 * The background: a cinema camera in outline whose reels turn and whose film runs, projecting a
 * flickering beam with dust drifting through it across the steps. It draws itself in once; the
 * loops (reels, film, flicker, dust) run only while the section is on screen, never with
 * reduced motion, and animate only transform, opacity and one small SVG dash.
 */
function Projector() {
  return (
    <div className="process-projector" aria-hidden="true">
      <div className="process-beam">
        {DUST.map((d, i) => (
          <i
            key={i}
            style={
              {
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                "--dx": d.dx,
                "--dy": d.dy,
                animationDuration: d.duration,
                animationDelay: d.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <svg className="process-camera" viewBox="0 0 440 320">
        <defs>
          <radialGradient id="process-lens-glow">
            <stop offset="0" stopColor="#8db0ff" stopOpacity="0.9" />
            <stop offset="0.3" stopColor="#105bff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#105bff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle className="process-camera-glow" cx="398" cy="188" r="70" fill="url(#process-lens-glow)" />
        <path className="process-film" d="M84 74V20h228v54M92 112c0 14 8 20 22 20M304 112c0 14-8 20-22 20" />
        <g className="process-camera-lines">
          <g className="process-reel">
            <circle pathLength={1} cx="138" cy="74" r="54" />
            <circle pathLength={1} cx="138" cy="74" r="12" />
            <circle pathLength={1} cx="138" cy="40" r="9" />
            <circle pathLength={1} cx="108" cy="92" r="9" />
            <circle pathLength={1} cx="168" cy="92" r="9" />
          </g>
          <g className="process-reel">
            <circle pathLength={1} cx="258" cy="74" r="54" />
            <circle pathLength={1} cx="258" cy="74" r="12" />
            <circle pathLength={1} cx="258" cy="40" r="9" />
            <circle pathLength={1} cx="228" cy="92" r="9" />
            <circle pathLength={1} cx="288" cy="92" r="9" />
          </g>
          <rect pathLength={1} x="76" y="132" width="240" height="122" rx="10" />
          <rect pathLength={1} x="40" y="156" width="36" height="44" rx="5" />
          <path pathLength={1} d="M316 164 384 136V240L316 222Z" />
          <path pathLength={1} d="M384 150h14v76h-14" />
          <path pathLength={1} d="M196 254 138 316M196 254v62M196 254l58 62" />
        </g>
      </svg>
    </div>
  );
}

/**
 * "Cum procedăm?": the steps on one line that draws itself once, slowly, segment by segment.
 * A spark rides the line, each node pulses and its icon draws as the line arrives, and it lands
 * with a clap on "Batem palma"; then the no-advance note comes up. Behind it, the Projector.
 *
 * The server renders the finished state. Only with motion allowed and the section off screen
 * at load does JS arm it, then play it once at 40% visible. CSS does the motion. The
 * projector's loops run only while the section is on screen (`is-visible`).
 */
export default function Process() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [phase, setPhase] = useState<Phase>("done");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = section.getBoundingClientRect();
    // Already on screen (a reload mid-page): leave it finished rather than replay under the reader.
    const arm = !reduced && !(box.top < window.innerHeight && box.bottom > 0);
    if (arm) setPhase("armed");

    let played = !arm;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (!played && entry.intersectionRatio >= 0.4) {
          played = true;
          setPhase("played");
        }
      },
      { threshold: [0, 0.4] },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={`process is-${phase}${visible ? " is-visible" : ""}`}
      style={{ "--last": process.length - 1 } as CSSProperties}
      id="process"
      aria-labelledby="process-title"
    >
      <Projector />

      <FadeContent>
        <h2 id="process-title">{site.process.title}</h2>
      </FadeContent>

      <div className="process-body">
        <ol className="process-line" ref={track}>
          {process.map((step, index) => (
            <li key={step.title} style={{ "--i": index } as CSSProperties}>
              <span className="process-node" aria-hidden="true" />
              <span className="process-run" aria-hidden="true" />
              {step.icon && (
                <svg className="process-icon" viewBox="0 0 24 24" aria-hidden="true">
                  {ICONS[step.icon]}
                </svg>
              )}
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
        <CarouselBar track={track} count={process.length} label={site.ui.carousel} autoplay={3200} />
        <p className="process-note">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle pathLength={1} cx="12" cy="12" r="10" />
            <path pathLength={1} d="m8 12.5 2.8 2.8L16.5 9.5" />
          </svg>
          <span>
            <strong>{site.process.note.lead}</strong> {site.process.note.text}
          </span>
        </p>
      </div>
    </section>
  );
}
