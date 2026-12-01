"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { site } from "@/content/site";

/** Natural size of the photo. All coordinates below were measured from it. */
const PHOTO = { width: 1672, height: 941 };
/** How long the timecode runs: until the strip has finished drawing. */
const INTRO_MS = 2200;
const FPS = 24;

type Point = readonly [number, number];

const TOP_EDGE: Point[] = [
  [-40, 960], [100, 850], [200, 770], [300, 678], [400, 586], [500, 507],
  [600, 437], [700, 372], [800, 308], [900, 249], [1000, 197], [1100, 154],
  [1200, 118], [1300, 85], [1400, 62], [1500, 42], [1600, 22], [1712, 4],
];
const BOTTOM_EDGE: Point[] = [
  [560, 980], [700, 850], [800, 770], [900, 690], [1000, 600], [1100, 525],
  [1200, 450], [1300, 390], [1400, 335], [1500, 285], [1600, 235], [1712, 190],
];
/** Sprocket hole centres and their approximate size: x, y, side. */
const HOLES = [
  [229, 812, 82], [359, 712, 82], [491, 601, 60], [612, 508, 58], [724, 428, 53],
  [831, 359, 46], [934, 300, 42], [1035, 248, 37], [1139, 202, 32], [1238, 165, 26],
  [1351, 123, 21], [1465, 92, 18], [1585, 66, 15],
] as const;

/** Smooth path through the points (Catmull-Rom converted to cubic beziers). */
function smoothPath(points: Point[]) {
  const round = (value: number) => Math.round(value * 10) / 10;
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    d += `C${round(p1[0] + (p2[0] - p0[0]) / 6)} ${round(p1[1] + (p2[1] - p0[1]) / 6)} ${round(p2[0] - (p3[0] - p1[0]) / 6)} ${round(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

const TOP_PATH = smoothPath(TOP_EDGE);
const BOTTOM_PATH = smoothPath(BOTTOM_EDGE);

/** Height of the sprocket line at a given photo x, so the light stays on the film. */
function filmY(x: number) {
  const first = HOLES[0];
  const last = HOLES[HOLES.length - 1];
  if (x <= first[0]) return first[1];
  if (x >= last[0]) return last[1];
  const next = HOLES.findIndex((hole) => hole[0] >= x);
  const a = HOLES[next - 1];
  const b = HOLES[next];
  return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
}

function formatTimecode(ms: number) {
  const totalFrames = Math.floor((ms / 1000) * FPS);
  const seconds = Math.floor(totalFrames / FPS);
  const frames = totalFrames % FPS;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `00:00:${pad(seconds)}:${pad(frames)}`;
}

/** Vector outline of the film. It draws itself, then hands over to the photograph. */
function FilmStripArt() {
  return (
    <svg
      className="strip-art"
      aria-hidden="true"
      viewBox={`0 0 ${PHOTO.width} ${PHOTO.height}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <defs>
        <radialGradient id="strip-bloom">
          <stop offset="0" stopColor="#ff8a00" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ff8a00" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ff8a00" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="strip-bloom" cx="800" cy="330" r="430" fill="url(#strip-bloom)" />
      <g className="strip-lines">
        <path className="strip-edge" pathLength={1} d={TOP_PATH} />
        <path className="strip-edge strip-edge-far" pathLength={1} d={BOTTOM_PATH} />
        <path className="strip-comet" pathLength={1} d={TOP_PATH} />
        {HOLES.map(([x, y, side], index) => {
          const next = HOLES[Math.min(index + 1, HOLES.length - 1)];
          const previous = HOLES[Math.max(index - 1, 0)];
          const angle =
            (Math.atan2(next[1] - previous[1], next[0] - previous[0]) * 180) / Math.PI;
          return (
            <rect
              key={x}
              className="strip-hole"
              pathLength={1}
              x={x - side / 2}
              y={y - side / 2}
              width={side}
              height={side}
              rx={side * 0.16}
              transform={`rotate(${angle.toFixed(1)} ${x} ${y})`}
              style={{ "--i": index } as React.CSSProperties}
            />
          );
        })}
      </g>
    </svg>
  );
}

/** The hero's full-bleed film strip: photo, drawn outline, light and scroll travel. */
export default function HeroFilm() {
  const media = useRef<HTMLDivElement>(null);
  const leak = useRef<HTMLDivElement>(null);
  const timecode = useRef<HTMLParagraphElement>(null);

  // The timecode follows the intro's own clock, so it stops when the strip does.
  useEffect(() => {
    const el = timecode.current;
    if (!el) return;
    const seen = document.documentElement.dataset.intro === "seen";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) return;
    let frame = 0;
    const tick = () => {
      const now = Number(document.timeline.currentTime ?? INTRO_MS);
      el.textContent = formatTimecode(Math.min(now, INTRO_MS));
      if (now < INTRO_MS) frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, []);

  // Scrolling pulls the film along its own axis. Grain pauses once out of view.
  useEffect(() => {
    const el = media.current;
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !hero) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (reduced.matches) {
          el.style.translate = "";
          return;
        }
        const progress = Math.min(window.scrollY / Math.max(hero.offsetHeight, 1), 1);
        el.style.translate = `${(progress * hero.offsetWidth * 0.045).toFixed(1)}px ${(progress * hero.offsetHeight * -0.05).toFixed(1)}px`;
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      hero.dataset.offscreen = String(!entry.isIntersecting);
    });
    observer.observe(hero);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);

  // A tangerine leak follows the pointer along the film, on a spring that stops when settled.
  useEffect(() => {
    const el = media.current;
    const light = leak.current;
    const hero = el?.closest<HTMLElement>(".hero");
    if (!el || !light || !hero) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let frame = 0;
    let last = 0;
    let x = PHOTO.width / 2;
    let velocity = 0;
    let target = x;
    let moved = false;

    const place = () => {
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      const scale = Math.max(width / PHOTO.width, height / PHOTO.height);
      const left = (width - PHOTO.width * scale) / 2 + x * scale;
      const top = (height - PHOTO.height * scale) / 2 + filmY(x) * scale;
      light.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) translate(-50%, -50%)`;
    };
    const tick = (time: number) => {
      const dt = Math.min((time - last) / 1000, 0.032) || 0.016;
      last = time;
      velocity += (70 * (target - x) - 15 * velocity) * dt;
      x += velocity * dt;
      place();
      if (Math.abs(target - x) < 0.5 && Math.abs(velocity) < 0.5) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const scale = Math.max(rect.width / PHOTO.width, rect.height / PHOTO.height);
      target = (event.clientX - rect.left - (rect.width - PHOTO.width * scale) / 2) / scale;
      target = Math.min(Math.max(target, 0), PHOTO.width);
      if (!moved) {
        moved = true;
        x = target;
        place();
      }
      light.dataset.on = "true";
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => {
      light.dataset.on = "false";
    };
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div className="hero-media" ref={media}>
        <Image
          src={site.hero.photo}
          alt={site.hero.photoAlt}
          fill
          preload
          // Cover-cropped: on tall screens the photo's width follows the height, not the width.
          sizes="max(110vw, 196vh)"
          className="hero-photo"
        />
        <div className="hero-sweep" aria-hidden="true" />
        <FilmStripArt />
        <div className="hero-leak" ref={leak} aria-hidden="true" />
      </div>
      <div className="hero-grain" aria-hidden="true" />
      <div className="hero-fade" aria-hidden="true" />
      <p className="hero-timecode" aria-hidden="true">
        <span className="status-dot" />
        <span ref={timecode}>{formatTimecode(INTRO_MS)}</span>
      </p>
    </>
  );
}
