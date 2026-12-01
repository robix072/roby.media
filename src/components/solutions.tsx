"use client";

import Arrow from "./arrow";
import FadeContent from "./fade-content";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { site } from "@/content/site";

const copy = site.solutions;
const demo = copy.demo;
const STEPS = copy.automations.length;
/** How long each step of the story holds. The active step's clip fills over this time. */
const STEP_MS = 2800;
/** The story's last state: everything shown, nothing in focus. It is also the server-rendered state. */
const DONE = STEPS + 1;

const money = (value: number) => `${Math.round(value).toLocaleString("ro-RO")} lei`;

/**
 * Section 4: custom solutions, shown through the broker CRM we built. A rebuilt copy of its call screen (invented
 * data) plays one request through it once, step by step: the step's clip fills on the left, the part of the
 * screen it changes is in focus and the rest dims. "Testează-l tu" swaps the story for a small simulated CRM.
 */
export default function Solutions() {
  const root = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const [step, setStep] = useState(DONE);
  const [motion, setMotion] = useState(false);
  const [testing, setTesting] = useState(false);
  // In test mode: which automations have run, and the one that ran last.
  const [fired, setFired] = useState<number[]>([]);
  const [lastFired, setLastFired] = useState(-1);
  const [event, setEvent] = useState<{ text: string; key: number } | null>(null);

  const stop = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const play = useCallback(() => {
    stop();
    setStep(0);
    for (let i = 1; i <= DONE; i++) {
      timers.current.push(window.setTimeout(() => setStep(i), 500 + (i - 1) * STEP_MS));
    }
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMotion(true);
    setStep(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.45 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      stop();
    };
  }, [play]);

  function startTest() {
    stop();
    setStep(DONE);
    setFired([]);
    setLastFired(-1);
    setEvent(null);
    setTesting(true);
  }

  function backToStory() {
    setTesting(false);
    if (motion) play();
  }

  const onEvent = useCallback((text: string, index: number) => {
    setEvent((last) => ({ text, key: (last?.key ?? 0) + 1 }));
    if (index < 0) return;
    setFired((list) => (list.includes(index) ? list : [...list, index]));
    setLastFired(index);
  }, []);

  const playing = !testing && step >= 1 && step <= STEPS;

  const clipState = (index: number) => {
    if (testing) {
      if (index === lastFired) return "is-active is-static";
      return fired.includes(index) ? "is-done" : "";
    }
    if (step === DONE) return "is-done";
    if (index + 1 === step) return "is-active";
    return index + 1 < step ? "is-done" : "";
  };

  return (
    <section
      className="solutions section-space"
      id="solutions"
      aria-labelledby="solutions-title"
      ref={root}
      style={{ "--step-ms": `${STEP_MS}ms` } as CSSProperties}
    >
      <div className="solutions-intro">
        <FadeContent className="solutions-heading" stagger={0.1}>
          <p className="eyebrow">{copy.label}</p>
          <h2 id="solutions-title" className="preserve-lines">
            {copy.title}
          </h2>
          <p className="section-description">{copy.description}</p>
        </FadeContent>

        <ol className="crm-steps">
          {copy.automations.map((item, index) => (
            <li key={item.when} className={`crm-clip ${clipState(index)}`}>
              <span className="crm-time">{item.time}</span>
              <b>{item.when}</b>
              <span className="crm-then">{item.then}</span>
              <i className="crm-fill" aria-hidden="true" />
            </li>
          ))}
        </ol>
        <p className="crm-note">{copy.demoNote}</p>
      </div>

      <div className={`crm-window${playing ? " is-spotlit" : ""}`}>
        <span className="browser-bar">
          <i />
          <i />
          <i />
          <span>{copy.window}</span>
        </span>
        <div className="crm-body">
          <nav className="crm-nav" aria-hidden="true">
            <b>{copy.window}</b>
            {copy.nav.map((item, index) => (
              <span key={item} className={index === copy.activeNav ? "is-active" : undefined}>
                {item}
              </span>
            ))}
          </nav>
          {testing ? <CrmTest onEvent={onEvent} /> : <CrmStory step={step} />}
        </div>

        <div className="crm-foot">
          {testing ? (
            event ? (
              <p className="crm-progress crm-event-line" key={event.key} role="status">
                {event.text}
              </p>
            ) : (
              <p className="crm-progress">{demo.hint}</p>
            )
          ) : step === DONE || step === 0 ? (
            <p className="crm-progress">
              {step === DONE ? copy.done : `${copy.stepLabel} 1/${STEPS}`}
              {motion && step === DONE && (
                <button className="crm-link" onClick={play}>
                  {copy.replay}
                </button>
              )}
            </p>
          ) : (
            <p className="crm-progress" aria-live="polite">
              <span className="crm-dots" aria-hidden="true">
                {copy.automations.map((item, index) => (
                  <i key={item.when} className={index < step ? "is-on" : undefined} />
                ))}
              </span>
              <b>
                {copy.stepLabel} {step}/{STEPS}
              </b>
              {copy.automations[step - 1].when}
            </p>
          )}
          <button
            className={testing ? "crm-try is-back" : "button-accent crm-try"}
            onClick={testing ? backToStory : startTest}
          >
            {testing ? copy.backToStory : copy.tryIt}
            {!testing && <Arrow />}
          </button>
        </div>
      </div>
    </section>
  );
}

/** The story: one request, revealed by step. Classes only; CSS does the motion. */
function CrmStory({ step }: { step: number }) {
  const at = (n: number) => (step >= n ? " is-in" : "");
  const focus = (...ns: number[]) => (ns.includes(step) ? " is-focus" : "");
  const status = step < 3 ? 0 : step < 4 ? 1 : 2;
  const fromCall = step >= 3;
  const lead = copy.lead;
  // Phones show one event at a time in a single slot under the fields: SMS, call summary, dossier, commission.
  const slot = step === 2 ? 0 : step === 3 ? 1 : step === 4 ? 2 : step >= 5 ? 3 : -1;

  return (
    <div className="crm-main" aria-hidden="true">
      <div className="crm-list">
        <p className="crm-heading">{copy.listTitle}</p>
        {copy.leads.map((item, index) => (
          <div
            key={item.name}
            className={
              index === 0
                ? `crm-row crm-new crm-spot crm-reveal${at(1)}${focus(1)}`
                : `crm-row crm-spot${step >= 1 ? "" : " is-up"}`
            }
          >
            <span className="crm-row-top">
              <b>{item.name}</b>
              {index === 0 ? <em>{copy.newBadge}</em> : <small>{item.when}</small>}
            </span>
            <span className="crm-row-meta">
              {item.site} · {item.want}
            </span>
          </div>
        ))}
      </div>

      <div className={`crm-card crm-reveal${at(1)}`} data-slot={slot}>
        {/* The status never dims; it pops when it changes, so each step has one selection. */}
        <span key={status} className="crm-status crm-status-float is-pop">
          {lead.statuses[status]}
        </span>
        <div className={`crm-card-head crm-spot${focus(1)}`}>
          <span className="crm-site">{lead.site}</span>
          <p className="crm-name">{lead.name}</p>
          <p className="crm-phone">{lead.phone}</p>
        </div>
        <div className={`crm-fields crm-spot${focus(3)}`}>
          {lead.fields.map((field) => (
            <div
              key={field.label}
              className={`crm-field${field.fromCall && step === 3 ? " is-new" : ""}`}
            >
              <span>{field.label}</span>
              <b>{field.fromCall && !fromCall ? "—" : field.value}</b>
            </div>
          ))}
        </div>
        <p className={`crm-event crm-spot crm-reveal${at(2)}${focus(2)}`} data-slot-item="0">
          {lead.sms}
        </p>
        <p className={`crm-event crm-spot crm-reveal${at(3)}${focus(3)}`} data-slot-item="1">
          {lead.summary}
        </p>
        <div className={`crm-dossier crm-spot crm-reveal${at(4)}${focus(4)}`} data-slot-item="2">
          <p>{lead.dossier}</p>
          <ul>
            {lead.documents.map((doc) => (
              <li key={doc} className="crm-doc">
                <i />
                {doc}
              </li>
            ))}
          </ul>
        </div>
        <p className={`crm-commission crm-spot crm-reveal${at(5)}${focus(5)}`} data-slot-item="3">
          <span>{lead.commission.label}</span>
          <b>{lead.commission.value}</b>
        </p>
      </div>
    </div>
  );
}

type Status = keyof typeof demo.statuses;
type Lead = {
  id: number;
  name: string;
  site: string;
  want: string;
  amount: number;
  months: number;
  phone: string;
  status: Status;
  income?: string;
  city?: string;
  docs: boolean[];
  /** Filled in by the call summary, from the simulated call. */
  callIncome: string;
  callCity: string;
};

const DOCS = copy.lead.documents;

function seedLeads(): Lead[] {
  return demo.leads.map((item, index) => ({
    ...item,
    id: index,
    status: item.status as Status,
    docs: "docs" in item && item.docs ? [...item.docs] : DOCS.map(() => false),
    callIncome: demo.fallbackIncome,
    callCity: demo.fallbackCity,
  }));
}

/** A small simulated CRM. State lives here only; nothing is sent anywhere. */
function CrmTest({ onEvent }: { onEvent: (text: string, automation: number) => void }) {
  const [leads, setLeads] = useState(seedLeads);
  const [selected, setSelected] = useState(0);
  const [calling, setCalling] = useState(false);
  const nextId = useRef(demo.leads.length);
  const poolIndex = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const emit = (text: string, automation = -1) => onEvent(text, automation);
  const update = (id: number, change: Partial<Lead> | ((lead: Lead) => Partial<Lead>)) =>
    setLeads((list) =>
      list.map((lead) =>
        lead.id === id ? { ...lead, ...(typeof change === "function" ? change(lead) : change) } : lead,
      ),
    );

  const lead = leads.find((item) => item.id === selected);

  function addLead() {
    const source = demo.pool[poolIndex.current++ % demo.pool.length];
    const id = nextId.current++;
    const fresh: Lead = {
      id,
      name: source.name,
      site: source.site,
      want: source.want,
      amount: source.amount,
      months: source.months,
      phone: source.phone,
      status: "new",
      docs: DOCS.map(() => false),
      callIncome: source.income,
      callCity: source.city,
    };
    setLeads((list) => [fresh, ...list]);
    setSelected(id);
    setCalling(false);
    emit(demo.events.lead.replace("{site}", source.site), 0);
    later(1400, () => emit(demo.events.sms, 1));
  }

  function call(target: Lead) {
    setCalling(true);
    later(1800, () => {
      setCalling(false);
      update(target.id, { status: "called", income: target.callIncome, city: target.callCity });
      emit(demo.events.summary, 2);
    });
  }

  function upload(target: Lead, index: number) {
    const docs = target.docs.map((done, i) => done || i === index);
    update(target.id, { docs });
    if (docs.every(Boolean)) emit(demo.events.docs, 3);
  }

  const commission = lead ? lead.amount * demo.commissionRate : 0;
  const statusIndex = (status: Status) => Object.keys(demo.statuses).indexOf(status);

  return (
    <div className="crm-main crm-test">
      <div className="crm-list">
        <div className="crm-list-head">
          <p className="crm-heading">{copy.listTitle}</p>
          <button className="crm-small" onClick={addLead}>
            + {demo.newLead}
          </button>
        </div>
        <div className="crm-rows">
          {leads.map((item) => (
            <button
              key={item.id}
              className={`crm-row${item.id === selected ? " is-selected" : ""}${item.status === "lost" ? " is-lost" : ""}`}
              onClick={() => {
                setSelected(item.id);
                setCalling(false);
              }}
            >
              <span className="crm-row-top">
                <b>{item.name}</b>
                {item.status === "new" ? <em>{copy.newBadge}</em> : <small>{demo.statuses[item.status]}</small>}
              </span>
              <span className="crm-row-meta">
                {item.site} · {item.want}
              </span>
            </button>
          ))}
        </div>
      </div>

      {lead ? (
        <div className="crm-card" key={`card-${lead.id}`}>
          <div className="crm-card-top">
            <span className="crm-site">{lead.site}</span>
            <span className="crm-status" data-step={statusIndex(lead.status)}>
              {demo.statuses[lead.status]}
            </span>
          </div>
          <p className="crm-name">{lead.name}</p>
          <p className="crm-phone">{lead.phone}</p>
          <div className="crm-fields">
            <div className="crm-field">
              <span>{copy.lead.fields[0].label}</span>
              <b>{lead.want}</b>
            </div>
            <div className="crm-field">
              <span>{copy.lead.fields[1].label}</span>
              <b>
                {money(lead.amount)} / {lead.months} luni
              </b>
            </div>
            <div className={`crm-field${lead.income ? "" : " is-empty"}`}>
              <span>{copy.lead.fields[2].label}</span>
              <b>{lead.income ?? "—"}</b>
            </div>
            <div className={`crm-field${lead.city ? "" : " is-empty"}`}>
              <span>{copy.lead.fields[3].label}</span>
              <b>{lead.city ?? "—"}</b>
            </div>
          </div>

          <div className="crm-stage-actions">
            {lead.status === "new" && (
              <button className="crm-action" disabled={calling} onClick={() => call(lead)}>
                {calling ? demo.calling : `${demo.call} ${lead.name.split(" ")[0]}`}
                {calling && <span className="crm-ring" aria-hidden="true" />}
              </button>
            )}
            {lead.status === "called" && (
              <>
                <button
                  className="crm-action"
                  onClick={() => {
                    update(lead.id, { status: "interested" });
                    emit(demo.events.dossier, 3);
                  }}
                >
                  {demo.interested}
                </button>
                <button
                  className="crm-action is-quiet"
                  onClick={() => {
                    update(lead.id, { status: "lost" });
                    emit(demo.events.lost);
                  }}
                >
                  {demo.notInterested}
                </button>
              </>
            )}
            {lead.status === "interested" && (
              <div className="crm-dossier">
                <p>{copy.lead.dossier}</p>
                <ul className="crm-upload">
                  {DOCS.map((doc, index) => (
                    <li key={doc}>
                      <span className={`crm-doc${lead.docs[index] ? "" : " is-missing"}`}>
                        <i />
                        {doc}
                      </span>
                      {lead.docs[index] ? (
                        <small>{demo.uploaded}</small>
                      ) : (
                        <button className="crm-small" onClick={() => upload(lead, index)}>
                          {demo.upload}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
                {lead.docs.every(Boolean) && (
                  <button className="crm-action" onClick={() => update(lead.id, { status: "bank" })}>
                    {demo.toBank}
                  </button>
                )}
              </div>
            )}
            {lead.status === "bank" && (
              <>
                <p className="crm-event">{demo.atBank}</p>
                <button className="crm-action" onClick={() => update(lead.id, { status: "approved" })}>
                  {demo.bankApproves}
                </button>
              </>
            )}
            {lead.status === "approved" && (
              <>
                <p className="crm-event">{demo.approved}</p>
                <button
                  className="crm-action"
                  onClick={() => {
                    update(lead.id, { status: "paid" });
                    emit(demo.events.commission, 4);
                  }}
                >
                  {demo.paid}
                </button>
              </>
            )}
            {lead.status === "paid" && (
              <div className="crm-split">
                <p className="crm-commission">
                  <span>{copy.lead.commission.label}</span>
                  <b>{money(commission)}</b>
                </p>
                {demo.split.map((part) => (
                  <p key={part.who}>
                    <span>
                      {part.who} · {Math.round(part.share * 100)}%
                    </span>
                    <b>{money(commission * part.share)}</b>
                  </p>
                ))}
              </div>
            )}
            {lead.status === "lost" && <p className="crm-event">{demo.archived}</p>}
          </div>
        </div>
      ) : (
        <div className="crm-card">
          <p className="crm-event">{demo.empty}</p>
        </div>
      )}

    </div>
  );
}
