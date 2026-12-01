"use client";

/*
 * FadeContent, adapted from React Bits (https://reactbits.dev).
 *
 * Changes from the original:
 * - TypeScript, plus an `as` prop so it can be the element it reveals instead of wrapping it,
 *   which keeps grids and semantic lists intact.
 * - Hidden content uses opacity rather than visibility, so unrevealed sections stay reachable
 *   by keyboard, screen readers and find-in-page.
 * - The noise effects fall back to a plain fade on touch devices, where SVG filters are costly.
 */

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SVG_NS = "http://www.w3.org/2000/svg";

type Effect = "fade" | "focus" | "develop" | "dissolve" | "mist" | "pixel";
type NoiseEffect = Extract<Effect, "dissolve" | "mist" | "pixel">;
type Look = { from: gsap.TweenVars; to: gsap.TweenVars; share: number };
type NoiseMask = {
  state: { progress: number };
  render: () => void;
  remove: () => void;
};

const isNoise = (effect: Effect): effect is NoiseEffect =>
  effect === "dissolve" || effect === "mist" || effect === "pixel";

const LEVELS = Array.from(
  { length: 33 },
  (_, i) => 1 / (1 + Math.exp(-10.8 * (i / 32 - 0.5))),
);

let maskCount = 0;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

const noiseFor = (kind: NoiseEffect, size: number) => {
  if (kind === "mist") {
    return {
      frequency: Math.min(Math.max(4 / size, 0.004), 0.02),
      octaves: 3,
      edge: 0.35,
      blur: 10,
      block: 0,
    };
  }
  if (kind === "pixel") {
    const block = 2 * Math.round(Math.min(Math.max(size / 32, 6), 24) / 2);
    return { frequency: 0.5 / block, octaves: 1, edge: 0.06, blur: 0, block };
  }
  return { frequency: 0.6, octaves: 1, edge: 0.15, blur: 0, block: 0 };
};

function createNoiseMask(
  target: HTMLElement,
  kind: NoiseEffect,
  floor: number,
  extraBlur: number,
): NoiseMask {
  const box = target.getBoundingClientRect();
  const { frequency, octaves, edge, blur, block } = noiseFor(
    kind,
    Math.sqrt(Math.max(box.width * box.height, 1)),
  );
  const node = (
    name: string,
    attrs: Record<string, string | number>,
    parent: Element,
  ) => {
    const child = document.createElementNS(SVG_NS, name);
    Object.entries(attrs).forEach(([key, value]) =>
      child.setAttribute(key, String(value)),
    );
    parent.appendChild(child);
    return child;
  };
  const svg = node(
    "svg",
    { width: 0, height: 0, "aria-hidden": "true" },
    document.body,
  ) as SVGSVGElement;
  svg.style.cssText =
    "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  maskCount += 1;
  const id = `fade-content-mask-${maskCount}`;
  const filter = node(
    "filter",
    {
      id,
      x: "-10%",
      y: "-10%",
      width: "120%",
      height: "120%",
      "color-interpolation-filters": "sRGB",
    },
    svg,
  );
  node(
    "feTurbulence",
    {
      type: "fractalNoise",
      baseFrequency: frequency,
      numOctaves: octaves,
      seed: Math.floor(Math.random() * 1000),
      result: "noise",
    },
    filter,
  );
  let source = "noise";
  if (block > 0) {
    const dot = block / 2 - 1;
    node(
      "feColorMatrix",
      {
        in: "noise",
        type: "matrix",
        values: "1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1",
        result: "gray",
      },
      filter,
    );
    node(
      "feFlood",
      { x: dot, y: dot, width: 2, height: 2, "flood-color": "#000", result: "dot" },
      filter,
    );
    node(
      "feComposite",
      { in: "dot", in2: "dot", width: block, height: block, result: "cell" },
      filter,
    );
    node("feTile", { in: "cell", result: "grid" }, filter);
    node(
      "feComposite",
      { in: "gray", in2: "grid", operator: "in", result: "samples" },
      filter,
    );
    node(
      "feMorphology",
      { in: "samples", operator: "dilate", radius: dot, result: "blocks" },
      filter,
    );
    source = "blocks";
  }
  node(
    "feColorMatrix",
    {
      in: source,
      type: "matrix",
      values: "0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.43 0 0 0 -0.21",
    },
    filter,
  );
  const curve = node(
    "feFuncA",
    { type: "table" },
    node("feComponentTransfer", { result: "mask" }, filter),
  );
  node(
    "feComposite",
    { in: "SourceGraphic", in2: "mask", operator: "in" },
    filter,
  );

  const url = `url(#${id})`;
  const blurFrom = blur + extraBlur;
  const state = { progress: 0 };
  let drawn = -1;

  const render = () => {
    const progress = state.progress;
    if (progress === drawn) return;
    drawn = progress;
    if (progress >= 1) {
      target.style.filter = "";
      target.style.opacity = "";
      return;
    }
    const front = progress * (1 + 2 * edge) - edge;
    curve.setAttribute(
      "tableValues",
      LEVELS.map((level) =>
        (
          floor +
          (1 - floor) * (1 - smoothstep(front - edge, front + edge, level))
        ).toFixed(3),
      ).join(" "),
    );
    target.style.filter =
      blurFrom > 0
        ? `${url} blur(${(blurFrom * (1 - progress)).toFixed(2)}px)`
        : url;
    target.style.opacity = progress <= 0 && floor <= 0 ? "0" : "";
  };

  render();

  return {
    state,
    render,
    remove: () => {
      svg.remove();
      target.style.filter = "";
    },
  };
}

const getLooks = (
  effect: Effect,
  blur: number,
  initialOpacity: number,
): Look[] => {
  const soften = (amount: number) => `blur(${amount}px)`;
  if (effect === "focus") {
    return [
      { from: { opacity: initialOpacity }, to: { opacity: 1 }, share: 0.6 },
      {
        from: { filter: soften(12 + blur), scale: 0.97 },
        to: { filter: soften(0), scale: 1 },
        share: 1,
      },
    ];
  }
  if (effect === "develop") {
    return [
      { from: { opacity: initialOpacity }, to: { opacity: 1 }, share: 0.5 },
      {
        from: {
          filter: `grayscale(1) contrast(0.55) brightness(1.3) ${soften(blur)}`,
        },
        to: { filter: `grayscale(0) contrast(1) brightness(1) ${soften(0)}` },
        share: 1,
      },
    ];
  }
  if (blur > 0) {
    return [
      {
        from: { opacity: initialOpacity, filter: soften(blur) },
        to: { opacity: 1, filter: soften(0) },
        share: 1,
      },
    ];
  }
  return [{ from: { opacity: initialOpacity }, to: { opacity: 1 }, share: 1 }];
};

/** Call after anything that changes page height, so later reveals keep correct positions. */
export function refreshFades() {
  ScrollTrigger.refresh();
}

type FadeContentProps = {
  children?: ReactNode;
  /** The element to render. Defaults to a div. */
  as?: ElementType;
  effect?: Effect;
  blur?: boolean | number;
  /** Seconds. */
  duration?: number;
  ease?: string;
  /** Seconds. */
  delay?: number;
  /** How far into the viewport the top of the content must be, from 0 to 1. */
  threshold?: number;
  initialOpacity?: number;
  /** Fades each direct child in turn, this many seconds apart. */
  stagger?: number;
  staggerFrom?: "start" | "end" | "center" | "edges" | "random";
  className?: string;
  style?: CSSProperties;
} & HTMLAttributes<HTMLElement>;

export default function FadeContent({
  children,
  as: Tag = "div",
  effect = "mist",
  blur = false,
  duration = 1.8,
  ease = "power2.out",
  delay = 0,
  threshold = 0.1,
  initialOpacity = 0,
  stagger = 0,
  staggerFrom = "start",
  className = "",
  style,
  ...props
}: FadeContentProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    let masks: NoiseMask[] = [];

    const ctx = gsap.context(() => {
      const targets =
        stagger > 0 && el.children.length
          ? (Array.from(el.children) as HTMLElement[])
          : [el];
      gsap.set(el, { opacity: 1 });

      if (reduce) return;

      const seconds = Math.max(duration, 0.01);
      const blurAmount = blur === true ? 10 : Math.max(Number(blur) || 0, 0);
      const startOpacity = clamp01(initialOpacity);
      const staggerVars =
        stagger > 0 ? { stagger: { each: stagger, from: staggerFrom } } : {};
      const look: Effect = touch && isNoise(effect) ? "fade" : effect;

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          if (isNoise(look)) {
            masks.forEach((mask) => mask.remove());
            masks = [];
          } else {
            gsap.set(targets, { clearProps: "filter,transform" });
          }
        },
      });

      if (isNoise(look)) {
        masks = targets.map((target) =>
          createNoiseMask(target, look, startOpacity, blurAmount),
        );
        tl.fromTo(
          masks.map((mask) => mask.state),
          { progress: 0 },
          {
            progress: 1,
            duration: seconds,
            ease,
            ...staggerVars,
            onUpdate: () => masks.forEach((mask) => mask.render()),
          },
          Math.max(delay, 0),
        );
      } else {
        getLooks(look, blurAmount, startOpacity).forEach((part) =>
          tl.fromTo(
            targets,
            part.from,
            { ...part.to, duration: seconds * part.share, ease, ...staggerVars },
            Math.max(delay, 0),
          ),
        );
      }

      ScrollTrigger.create({
        trigger: el,
        start: () => {
          const height = window.innerHeight;
          const limit = document.documentElement.scrollHeight - height;
          const top = el.getBoundingClientRect().top + window.scrollY;
          const start = top - height * (1 - threshold);
          return start > limit ? limit - 1 : start;
        },
        once: true,
        onEnter: () => {
          tl.play();
        },
      });
    }, el);

    return () => {
      ctx.revert();
      masks.forEach((mask) => mask.remove());
    };
  }, [
    effect,
    blur,
    duration,
    ease,
    delay,
    threshold,
    initialOpacity,
    stagger,
    staggerFrom,
  ]);

  return (
    <Tag
      ref={ref}
      className={className ? `fade-content ${className}` : "fade-content"}
      style={{ opacity: 0, ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
}
