"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { site } from "@/content/site";

const copy = site.screenplay;
type Phase = "write" | "roll" | "taken";
type Field = "name" | "message" | "email";
type Errors = Partial<Record<Field, string>>;

/**
 * The shot. Autofocus runs from the shutter press; at `flashStart` the flash begins (pre-flash at
 * 4%, the main flash peaks at 18% of `flashLength`, about 235 ms in). `swap` and `mail` count from
 * the flash's start, so the page becomes a photo while the screen is white.
 */
const SHOT = { flashStart: 520, flashLength: 1300, swap: 245, mail: 400 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");

/** The email body: the scene, as plain text in screenplay layout. */
function scene(name: string, kind: string, message: string, email: string, phone: string) {
  const pad = (text: string, width: number) => " ".repeat(Math.max(0, width)) + text;
  const lines = [
    copy.scene,
    copy.slug,
    "",
    `${name} ${copy.afterName.replace(/\.\s*Are în minte$/, ".")}`,
    kind ? fill(copy.mailLines.wants, { kind }) : "",
    "",
    pad(name.toUpperCase(), 20),
    pad(copy.parenthetical, 12),
    ...message.split("\n").map((line) => pad(line, 8)),
    "",
    fill(copy.mailLines.contact, { name, email }) +
      (phone ? fill(copy.mailLines.phone, { phone }) : "") +
      ".",
    "",
    pad(copy.mailLines.cut, 30),
  ];
  return lines.filter((line, i, all) => line !== "" || all[i - 1] !== "").join("\n");
}

type Props = {
  open: boolean;
  /** Where the page should rise from (the page in the Contact section), if anywhere. */
  from: DOMRect | null;
  onClose: () => void;
};

/**
 * The contact popup: a screenplay page with blanks. The visitor's name becomes the character,
 * their message the dialogue. "Trage cadrul" runs the shot: autofocus brackets, a pre-flash and
 * a flash, and under the flash the page becomes a developing photograph with the end card.
 * Submitting opens an email draft written as the scene; nothing is sent by the site.
 */
export default function Screenplay({ open, from, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = useRef<HTMLElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const endTitle = useRef<HTMLHeadingElement>(null);
  const timers = useRef<number[]>([]);
  const [phase, setPhase] = useState<Phase>("write");
  const [name, setName] = useState("");
  const [kind, setKind] = useState("");
  const [text, setText] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [date, setDate] = useState("");

  const clearTimers = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  };

  // Open and close the native dialog; lock page scroll and give focus back on close.
  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    const returnFocus = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    // With a mouse, start the writer on the first blank once the page has landed.
    const focusFirst = window.setTimeout(() => {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        el.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true });
      }
    }, 650);
    return () => {
      window.clearTimeout(focusFirst);
      el.close();
      document.body.style.overflow = overflow;
      returnFocus?.focus({ preventScroll: true });
    };
  }, [open]);

  // The page rises from where it was in the Contact section, or from below.
  useLayoutEffect(() => {
    const el = photo.current;
    if (!open || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = el.getBoundingClientRect();
    const start = from
      ? `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${
          from.top + from.height / 2 - (to.top + to.height / 2)
        }px) scale(${from.width / to.width}) rotate(3deg)`
      : "translateY(40vh) rotate(4deg)";
    el.animate([{ transform: start, opacity: from ? 1 : 0 }, { transform: "none", opacity: 1 }], {
      duration: 820,
      easing: "cubic-bezier(0.32, 0.72, 0, 1)",
    });
  }, [open, from]);

  // After a take, closing resets the page for the next scene. A half-written page is kept.
  function close() {
    if (phase === "roll") return;
    clearTimers();
    if (phase === "taken") {
      setPhase("write");
      setName("");
      setKind("");
      setText("");
      setEmail("");
      setPhone("");
    }
    onClose();
  }

  useEffect(() => clearTimers, []);

  // The dialogue grows with what is written.
  useLayoutEffect(() => {
    const el = message.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [text, open]);

  const who = name.trim();
  const cue = who ? who.toUpperCase() : copy.cueFallback;

  function change(field: Field, set: (value: string) => void) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      set(event.target.value);
      if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    };
  }

  function shoot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase !== "write") return;
    const found: Errors = {};
    if (!who) found.name = copy.errors.name;
    if (!text.trim()) found.message = copy.errors.message;
    if (!email.trim()) found.email = copy.errors.email;
    else if (!EMAIL.test(email.trim())) found.email = copy.errors.emailInvalid;
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const href = `mailto:${site.email}?subject=${encodeURIComponent(
      fill(copy.subject, { name: who }),
    )}&body=${encodeURIComponent(scene(who, kind, text.trim(), email.trim(), phone.trim()))}`;
    setDate(new Date().toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }));

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("taken");
      window.location.href = href;
      return;
    }
    setPhase("roll");
    const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
    later(SHOT.flashStart, () => {
      // A dim pre-flash, a beat of dark, then the flash, falling off fast and then slowly.
      flash.current?.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 0.26, offset: 0.04 },
          { opacity: 0, offset: 0.09 },
          { opacity: 0, offset: 0.16 },
          { opacity: 0.94, offset: 0.18 },
          { opacity: 0.9, offset: 0.21 },
          { opacity: 0.55, offset: 0.3 },
          { opacity: 0.3, offset: 0.42 },
          { opacity: 0.14, offset: 0.58 },
          { opacity: 0.05, offset: 0.76 },
          { opacity: 0, offset: 1 },
        ],
        { duration: SHOT.flashLength, easing: "linear" },
      );
      // Timed from the flash itself, so the page turns into the photo while the screen is white.
      later(SHOT.swap, () => setPhase("taken"));
      later(SHOT.mail, () => {
        window.location.href = href;
      });
    });
  }

  // Move focus to the end card once the photo is taken, so screen readers hear the outcome.
  useEffect(() => {
    if (phase === "taken") endTitle.current?.focus({ preventScroll: true });
  }, [phase]);

  const note = (field: Field) =>
    errors[field] ? (
      <span className="script-note" id={`script-${field}-note`} role="alert">
        {errors[field]}
      </span>
    ) : null;
  const size = (value: string, placeholder: string) =>
    Math.max(value.length, placeholder.length) + 1;
  const locked = phase !== "write";

  return (
    <dialog
      ref={dialog}
      className="script"
      data-phase={phase}
      aria-labelledby="script-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="script-bar">
        <h2 id="script-title">{copy.title}</h2>
        <button className="script-close" type="button" onClick={close} disabled={phase === "roll"}>
          {copy.close}
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="script-stage">
        <figure ref={photo} className="script-photo">
          <span className="script-af" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <form className="script-page" onSubmit={shoot} noValidate>
            <span className="script-holes" aria-hidden="true" />
            <header className="script-head">
              <span>{copy.scene}</span>
              <span>{copy.header}</span>
              <span>{copy.page}</span>
            </header>

            <p className="script-slug">{copy.slug}</p>

            <p className="script-action">
              <input
                className="script-blank"
                name="name"
                value={name}
                onChange={change("name", setName)}
                placeholder={copy.namePlaceholder}
                aria-label={copy.nameLabel}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "script-name-note" : undefined}
                autoComplete="name"
                maxLength={60}
                size={size(name, copy.namePlaceholder)}
                readOnly={locked}
              />
              {note("name")} {copy.afterName}{" "}
              <span className="script-kinds" role="radiogroup" aria-label={copy.kindsLabel}>
                {copy.kinds.map((option, index) => (
                  <label key={option} className="script-kind">
                    <input
                      type="radio"
                      name="kind"
                      value={option}
                      checked={kind === option}
                      onChange={() => setKind(option)}
                      disabled={locked}
                    />
                    <span className="script-kind-word">
                      {option}
                      {/* A director's pen circle around the choice. */}
                      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                        <path
                          pathLength={1}
                          d="M8 22C6 10 30 4 52 5s42 6 41 17-24 14-46 13S4 31 10 17c3-6 12-10 22-11"
                        />
                      </svg>
                    </span>
                    {index < copy.kinds.length - 1 && <span aria-hidden="true"> / </span>}
                  </label>
                ))}
              </span>
              .
            </p>

            <div className="script-dialogue">
              <p className="script-cue" aria-hidden="true">
                {cue}
              </p>
              <p className="script-paren" aria-hidden="true">
                {copy.parenthetical}
              </p>
              <textarea
                ref={message}
                className="script-blank script-line"
                name="message"
                rows={2}
                value={text}
                onChange={change("message", setText)}
                placeholder={copy.messagePlaceholder}
                aria-label={copy.messageLabel}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "script-message-note" : undefined}
                maxLength={1500}
                readOnly={locked}
              />
              {note("message")}
            </div>

            <p className="script-action">
              {who || copy.characterFallback} {copy.beforeEmail}{" "}
              <input
                className="script-blank"
                name="email"
                type="email"
                value={email}
                onChange={change("email", setEmail)}
                placeholder={copy.emailPlaceholder}
                aria-label={copy.emailLabel}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "script-email-note" : undefined}
                autoComplete="email"
                inputMode="email"
                maxLength={254}
                size={size(email, copy.emailPlaceholder)}
                readOnly={locked}
              />
              {note("email")} {copy.beforePhone}{" "}
              <input
                className="script-blank"
                name="phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={copy.phonePlaceholder}
                aria-label={copy.phoneLabel}
                autoComplete="tel"
                inputMode="tel"
                maxLength={30}
                size={size(phone, copy.phonePlaceholder)}
                readOnly={locked}
              />
              .
            </p>

            <p className="script-transition">{copy.transition}</p>

            <div className="script-shoot">
              <button className="script-shutter" type="submit" disabled={locked}>
                <span className="script-shutter-ring" aria-hidden="true">
                  <span />
                </span>
                {copy.submit}
              </button>
              <p>{copy.note}</p>
            </div>
          </form>
          <figcaption className="script-caption" aria-hidden={phase !== "taken"}>
            <span>{copy.end.caption}</span>
            <span>{who.toUpperCase()}</span>
            <span>{date}</span>
          </figcaption>
        </figure>

        {phase === "taken" && (
          <div className="script-end" aria-live="polite">
            <p className="script-end-label">{copy.end.label}</p>
            <h3 ref={endTitle} tabIndex={-1}>
              {copy.end.title}
            </h3>
            <p>{copy.end.text}</p>
            <p className="script-end-fallback">
              {copy.end.fallback} <a href={`mailto:${site.email}`}>{site.email}</a>{" "}
              {copy.end.orCall} <a href={site.phone.href}>{site.phone.label}</a>.
            </p>
            <button className="button-accent" type="button" onClick={close}>
              {copy.end.close}
            </button>
            <p className="script-fade-out" aria-hidden="true">
              {copy.end.fadeOut}
            </p>
          </div>
        )}
      </div>

      <div ref={flash} className="script-flash" aria-hidden="true" />
    </dialog>
  );
}
