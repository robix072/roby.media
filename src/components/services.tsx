"use client";

import Image from "next/image";
import Arrow from "./arrow";
import CarouselBar from "./carousel";
import FadeContent from "./fade-content";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { site, packages } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

/** The pinned stage plays only where there is room for it and motion is welcome. */
const STAGE_QUERY = "(min-width: 1001px) and (prefers-reduced-motion: no-preference)";
/** How far the clapper opens on the stage, in degrees. */
const OPEN_ANGLE = 24;
/** Columns sampled along a beat for its funnel-shaped clip. */
const FUNNEL_COLUMNS = 22;
/** Half the height of the funnel's neck at the slate's mouth, in pixels. */
const NECK = 7;

const pad = (value: number) => String(value).padStart(2, "0");

const CLAP_MS = 620;
/** Phones: how long each step of "Cum decurge" stays on show before the next one takes over. */
const SHOT_MS = 3000;

/** Open slowly, hold, strike fast, then a small bounce off the lower stick. */
const clapFrames = (angle: number): Keyframe[] => [
  { transform: "rotate(0deg)", offset: 0, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
  { transform: `rotate(${-angle}deg)`, offset: 0.42 },
  { transform: `rotate(${-angle}deg)`, offset: 0.5, easing: "cubic-bezier(0.7, 0, 1, 0.6)" },
  { transform: "rotate(0deg)", offset: 0.66, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
  { transform: `rotate(${-angle * 0.09}deg)`, offset: 0.78, easing: "ease-in" },
  { transform: "rotate(0deg)", offset: 0.9 },
  { transform: "rotate(0deg)", offset: 1 },
];

/** The board takes the hit a little as the stick lands. */
const RECOIL_FRAMES: Keyframe[] = [
  { transform: "translateY(0)", offset: 0.65 },
  { transform: "translateY(2px)", offset: 0.68 },
  { transform: "translateY(0)", offset: 0.86 },
];

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const smooth = (value: number) => value * value * (3 - 2 * value);
const easeInOut = (value: number) =>
  value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2;
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** Where a beat rests on the stage and where the slate's mouth is, both in the stage's coordinates. */
type Geometry = { left: number; top: number; width: number; height: number; mouthX: number; mouthY: number };

/**
 * Draws one beat at progress p (0 inside the slate, 1 at rest) like the macOS genie: it slides out of the slate's
 * mouth, squeezed into a funnel that widens to its full height as it travels. Runs only while a scrubbed tween
 * moves, so nothing animates on its own.
 */
function genie(el: HTMLElement, g: Geometry, p: number) {
  if (p <= 0.001) {
    el.style.opacity = "0";
    el.style.transform = "";
    el.style.clipPath = "inset(50%)";
    return;
  }
  el.style.opacity = "1";
  if (p >= 0.999) {
    el.style.transform = "";
    el.style.clipPath = "";
    return;
  }
  const e = easeInOut(p);
  const { left, top, width, height, mouthX, mouthY } = g;
  const reach = Math.max(left - mouthX, 1);
  const shift = -(left + width - mouthX) * (1 - e);
  const scale = lerp(0.18, 1, smooth(e));
  const restCenter = top + height / 2;
  const center = lerp(mouthY, restCenter, e);
  el.style.transform = `translate(${shift}px, ${center - restCenter}px) scaleY(${scale})`;

  // The funnel lives on the stage, anchored at the mouth. Each column's visible band is mapped back into the
  // beat's own coordinates, which the clip uses before the transform applies.
  const fullHalf = (height * scale) / 2 + 12;
  const top_: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= FUNNEL_COLUMNS; i++) {
    const localX = (width * i) / FUNNEL_COLUMNS;
    const stageX = left + shift + localX;
    let upper = height / 2;
    let lower = height / 2;
    if (stageX > mouthX) {
      const f = smooth(clamp01((stageX - mouthX) / reach));
      const half = lerp(NECK, fullHalf, f);
      const middle = lerp(mouthY, center, f);
      upper = height / 2 + (middle - half - center) / scale;
      lower = height / 2 + (middle + half - center) / scale;
    }
    top_.push(`${localX.toFixed(1)}px ${upper.toFixed(1)}px`);
    bottom.unshift(`${localX.toFixed(1)}px ${lower.toFixed(1)}px`);
  }
  el.style.clipPath = `polygon(${[...top_, ...bottom].join(",")})`;
}

/**
 * Services as a call sheet. On wide screens the section pins to the viewport with the slate locked on the left:
 * the clapper opens and a whole scene (title, description and steps) comes out of the slate, then goes back in as
 * the slate claps onto the next scene, which takes its place. Elsewhere each scene is a plain block that
 * claps its own stick as it reaches mid-screen.
 */
export default function Services() {
  const [scene, setScene] = useState(0);
  // Phones: the step of "Cum decurge" on show in every scene, and whether it advances on its own.
  const [shot, setShot] = useState(0);
  const [shotsRunning, setShotsRunning] = useState(false);
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLImageElement>(null);
  const clapper = useRef<HTMLImageElement>(null);

  // On phones the steps take turns, so a scene shows one at a time. They advance only while the
  // scenes are on screen, never with reduced motion, and never above 760px where all steps show.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    if (!window.matchMedia("(max-width: 760px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => setShotsRunning(entry.isIntersecting), {
      threshold: 0.3,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shotsRunning) return;
    const timer = window.setTimeout(() => setShot((n) => n + 1), SHOT_MS);
    return () => window.clearTimeout(timer);
  }, [shot, shotsRunning]);

  useEffect(() => {
    const scenes = Array.from(list.current?.querySelectorAll(".scene") ?? []);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = -1;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = scenes.indexOf(entry.target);
          // On the pinned stage the scroll timeline owns the slate.
          if (section.current?.dataset.stage) return;
          if (!entry.isIntersecting || index === current) return;
          current = index;
          setScene(index);
          if (reduce) return;
          // A fast scroll crosses scenes mid-clap. The number updates; the swing finishes first.
          if (!clapper.current?.getAnimations().length) {
            clapper.current?.animate(clapFrames(17), { duration: CLAP_MS });
            plate.current?.animate(RECOIL_FRAMES, { duration: CLAP_MS });
          }
          // Narrow screens have no slate, so each scene claps its own stick.
          entry.target
            .querySelector(".scene-clapper")
            ?.animate(clapFrames(7), { duration: CLAP_MS });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    scenes.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sectionEl = section.current;
    const listEl = list.current;
    const boardEl = board.current;
    const clapperEl = clapper.current;
    const plateEl = plate.current;
    if (!sectionEl || !listEl || !boardEl || !clapperEl || !plateEl) return;
    const mm = gsap.matchMedia();
    mm.add(STAGE_QUERY, () => {
      sectionEl.dataset.stage = "true";
      const scenes = gsap.utils.toArray<HTMLElement>(".scene", listEl);
      const beats = scenes.map((el) => gsap.utils.toArray<HTMLElement>(".beat", el));
      const progress = new Map<HTMLElement, number>();
      const geometry = new Map<HTMLElement, Geometry>();

      // Layout offsets ignore transforms, so this measures right even mid-sequence.
      const measure = () => {
        const stage = listEl.getBoundingClientRect();
        const slate = boardEl.getBoundingClientRect();
        // The clapper is hinged on the left, so the gap opens on the right. Opened to OPEN_ANGLE, the stick's
        // underside ends near (93%, -28.5%) of the board's width and the lower striped bar starts at 11.4%, so the
        // middle of that opening is where the genie starts.
        const mouthX = slate.left + slate.width * 0.93 - stage.left;
        const mouthY = slate.top - slate.width * 0.085 - stage.top;
        beats.flat().forEach((el) => {
          geometry.set(el, {
            left: el.offsetLeft,
            top: el.offsetTop,
            width: el.offsetWidth,
            height: el.offsetHeight,
            mouthX,
            mouthY,
          });
          genie(el, geometry.get(el)!, progress.get(el) ?? 0);
        });
      };
      measure();

      const move = (el: HTMLElement, to: 0 | 1, duration: number) => {
        const proxy = { p: 1 - to };
        return gsap.to(proxy, {
          p: to,
          duration,
          ease: "none",
          immediateRender: false,
          onUpdate: () => {
            progress.set(el, proxy.p);
            genie(el, geometry.get(el)!, proxy.p);
          },
        });
      };

      const feet = scenes.map((el) => el.querySelector(".scene-foot"));
      gsap.set(scenes, { autoAlpha: 1 });
      gsap.set(feet, { autoAlpha: 0, y: 12 });

      // Timeline times at which the slate claps onto the next scene number.
      const cuts: number[] = [];
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top top",
          end: () => `+=${window.innerHeight * scenes.length * 1.1}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onRefresh: measure,
          snap: {
            snapTo: "labelsDirectional",
            duration: { min: 0.25, max: 0.7 },
            delay: 0.08,
            ease: "power1.inOut",
          },
          onUpdate: () => {
            const time = timeline.time();
            setScene(Math.min(cuts.filter((at) => time >= at).length, packages.length - 1));
          },
        },
      });

      timeline.addLabel("start");
      beats.forEach((sceneBeats, index) => {
        const body = sceneBeats[0];
        timeline.to(clapperEl, { rotation: -OPEN_ANGLE, duration: 0.6, ease: "power3.out" });
        // The whole scene comes out in one go: its title, description and every step.
        timeline.add(move(body, 1, 1.2), "<0.1");
        timeline.to(feet[index], { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, "<0.6");
        timeline.addLabel(`scene-${index}`);
        timeline.to({}, { duration: 0.6 });

        if (index < beats.length - 1) {
          // Back into the slate, so the next scene can take its place.
          timeline.to(feet[index], { autoAlpha: 0, y: 12, duration: 0.4, ease: "power2.in" });
          timeline.add(move(body, 0, 1), "<");
          // The strike: fast, with the board taking the hit, onto the next scene number.
          timeline.to(clapperEl, { rotation: 0, duration: 0.25, ease: "power3.in" });
          timeline.to(plateEl, { y: 3, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" });
          cuts.push(timeline.duration());
        }
      });
      timeline.addLabel("end");

      // The pin adds scroll length, so every reveal below has to re-measure.
      ScrollTrigger.refresh();
      return () => {
        delete sectionEl.dataset.stage;
        beats.flat().forEach((el) => {
          el.style.opacity = "";
          el.style.transform = "";
          el.style.clipPath = "";
        });
        setScene(0);
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      className="services section-space"
      id="services"
      aria-labelledby="services-title"
      ref={section}
    >
      <span className="film-burn" aria-hidden="true" />
      <span className="film-rails" aria-hidden="true" />
      <FadeContent className="section-heading" stagger={0.1}>
        <p className="eyebrow">{site.services.label}</p>
        <div>
          <h2 id="services-title" className="preserve-lines">
            {site.services.title}
          </h2>
          <p className="section-description">{site.services.description}</p>
        </div>
      </FadeContent>

      <div className="call-sheet">
        <div className="slate-column" aria-hidden="true">
          <FadeContent className="slate" effect="fade" duration={1.2}>
            <div className="slate-plate" ref={plate}>
              <Image
                className="slate-board"
                ref={board}
                src={site.services.slate.board}
                alt=""
                width={1000}
                height={654}
                sizes="440px"
              />
              <Image
                className="slate-clapper"
                ref={clapper}
                src={site.services.slate.clapper}
                alt=""
                width={1000}
                height={114}
                sizes="440px"
              />
              <div className="slate-writing">
                <p className="slate-cell">
                  <span>{site.services.slate.production}</span>
                  <Image
                    className="slate-logo"
                    src="/logo.svg"
                    alt=""
                    width={600}
                    height={134}
                  />
                </p>
                <p className="slate-cell slate-scene">
                  <span>
                    <i />
                    {site.services.sceneLabel}
                  </span>
                  <b>
                    {pad(scene + 1)}
                    <small>/{pad(packages.length)}</small>
                  </b>
                </p>
                <p className="slate-title">{packages[scene].title}</p>
              </div>
            </div>
          </FadeContent>
        </div>

        <div className="scene-list" ref={list}>
          {packages.map((service, index) => (
            <FadeContent as="article" className="scene" key={service.id}>
              <Image
                className="scene-clapper"
                src={site.services.slate.clapper}
                alt=""
                width={1000}
                height={114}
                sizes="(max-width: 1000px) 92vw, 1px"
              />
              <div className="scene-body beat">
                <p className="scene-number">
                  {site.services.sceneLabel} {pad(index + 1)}
                </p>
                <h3>{service.title}</h3>
                {service.price && <p className="package-price">{service.price}</p>}
                <p className="scene-description">{service.description}</p>
                {service.inclusions && (
                  <ul className="package-inclusions">
                    {service.inclusions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}

                <p className="shots-label">{site.services.stepsLabel}</p>
                <ol
                  className="shots"
                  style={{ "--count": service.steps.length, "--shot-ms": `${SHOT_MS}ms` } as CSSProperties}
                >
                  {service.steps.map((step, stepIndex) => (
                    <li
                      key={step.title}
                      className={stepIndex === shot % service.steps.length ? "is-on" : undefined}
                      onClick={() => setShot(stepIndex)}
                    >
                      <span className="shot-number">
                        {index + 1}
                        {String.fromCharCode(65 + stepIndex)}
                      </span>
                      <div>
                        <h4>{step.title}</h4>
                        <p>{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="scene-foot">
                <p>{service.tags.join(" · ")}</p>
                <a
                  className="text-link"
                  href={`mailto:${site.email}?subject=${encodeURIComponent(service.title)}`}
                  aria-label={`${site.services.cta}: ${service.title}`}
                >
                  {site.services.cta}
                  <Arrow diagonal />
                </a>
              </div>
            </FadeContent>
          ))}
        </div>
        <CarouselBar track={list} count={packages.length} label={site.ui.carousel} />
      </div>
    </section>
  );
}
