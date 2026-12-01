"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

/** How long autoplay waits after the visitor touches a track before it moves again. */
const HOLD_MS = 7000;

/** The card a horizontal snap track is resting on. Reads scroll once per frame, never per card. */
function useSnapIndex(track: RefObject<HTMLElement | null>) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const items = el.children;
      if (items.length < 2) return;
      const step = (items[1] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft;
      if (!step) return;
      // The last card can't reach the left edge, so the end of the track counts as the last card.
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
      setIndex(atEnd ? items.length - 1 : Math.round(el.scrollLeft / step));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [track]);

  return index;
}

/** Scrolls a snap track to one of its cards without moving the page. */
export function scrollToCard(track: HTMLElement | null, index: number) {
  const items = track?.children;
  if (!track || !items?.length) return;
  const target = items[Math.min(index, items.length - 1)] as HTMLElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.scrollTo({
    left: target.offsetLeft - (items[0] as HTMLElement).offsetLeft,
    behavior: reduce ? "auto" : "smooth",
  });
}

/**
 * The counter under a phone carousel: "02 / 05" in slate mono and one segment per card.
 * CSS shows it only where the track actually scrolls sideways (760px and below).
 *
 * With `autoplay` (ms per card) the active segment fills like a progress bar, and when its CSS animation ends
 * the track moves to the next card, looping. It runs only while the track is on screen and no dialog is open,
 * and holds for a while after the visitor touches the track or a segment. Reduced motion turns animations off,
 * and a hidden bar never animates, so neither ever autoplays.
 */
export default function CarouselBar({
  track,
  count,
  label,
  autoplay,
}: {
  track: RefObject<HTMLElement | null>;
  count: number;
  label: string;
  autoplay?: number;
}) {
  const index = useSnapIndex(track);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const holdTimer = useRef(0);
  const pad = (n: number) => String(n).padStart(2, "0");

  const hold = () => {
    setHeld(true);
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => setHeld(false), HOLD_MS);
  };

  useEffect(() => {
    const el = track.current;
    if (!autoplay || !el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.6,
    });
    observer.observe(el);
    const onTouch = () => {
      setHeld(true);
      window.clearTimeout(holdTimer.current);
      holdTimer.current = window.setTimeout(() => setHeld(false), HOLD_MS);
    };
    el.addEventListener("pointerdown", onTouch, { passive: true });
    el.addEventListener("wheel", onTouch, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("pointerdown", onTouch);
      el.removeEventListener("wheel", onTouch);
      window.clearTimeout(holdTimer.current);
    };
  }, [autoplay, track]);

  const playing = Boolean(autoplay) && visible && !held;

  return (
    <div
      className={`carousel-bar${playing ? " is-playing" : ""}`}
      style={autoplay ? ({ "--auto-ms": `${autoplay}ms` } as CSSProperties) : undefined}
    >
      <span className="carousel-count" aria-hidden="true">
        {pad(index + 1)} / {pad(count)}
      </span>
      <span className="carousel-dots" role="group" aria-label={label}>
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            type="button"
            className={i === index ? "is-active" : undefined}
            aria-label={`${i + 1} / ${count}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => {
              if (autoplay) hold();
              scrollToCard(track.current, i);
            }}
            onAnimationEnd={() => {
              if (i !== index || !playing) return;
              // A project panel or the screenplay is open: wait, then start the segment again.
              if (document.querySelector("dialog[open]")) return hold();
              scrollToCard(track.current, index + 1 >= count ? 0 : index + 1);
            }}
          />
        ))}
      </span>
    </div>
  );
}
