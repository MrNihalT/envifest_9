import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowLeft, CalendarDays, Clock, ExternalLink, IndianRupee, MapPin, Maximize2, Ticket, X } from "lucide-react";
import type { Envi9Event } from "../data/types";
import { categorySuits, dialogArt, fileNumber, known, posterOriginal, type EventDetails } from "../data/eventMeta";

interface EventQRModalProps {
  event: Envi9Event | null;
  onClose: () => void;
}

/** Event file dialog: card art, facts, poster and, when approved data exists, static payment instructions. */
export function EventQRModal({ event, onClose }: EventQRModalProps) {
  return createPortal(
    <AnimatePresence>
      {event && <EventDialog key={event.id} event={event} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function Pending({ children = "Pending" }: { children?: string }) {
  return <span className="evd-pending">{children}</span>;
}

function EventDialog({ event, onClose }: { event: Envi9Event; onClose: () => void }) {
  const lenis = useLenis();
  const reducedMotion = useReducedMotion() === true;
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const posterButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const [posterView, setPosterView] = useState(false);

  const details = event as EventDetails;
  const art = dialogArt(event.id);
  const poster = event.eventPoster;
  const suit = categorySuits[event.category];
  const file = fileNumber(event.id);
  const canPay = !event.preview && Boolean(event.payment?.qrSrc && event.payment.upiId && event.payment.payeeName && event.fee.trim());
  const rules = event.rules.filter(rule => !/will be announced/i.test(rule));
  const quick: { icon: typeof CalendarDays; label: string; value: string | null }[] = [
    { icon: CalendarDays, label: "Date", value: event.day ? `Day ${event.day}` : null },
    { icon: Clock, label: "Time", value: known(event.time) },
    { icon: MapPin, label: "Venue", value: known(event.venue) },
    { icon: IndianRupee, label: "Fee", value: known(event.fee) },
  ];
  const facts: [string, string | null][] = [
    ["Format", event.kind],
    ["Participation", details.participation ?? null],
    ["Team size", details.teamSize ?? null],
    ["Registration deadline", details.registrationDeadline ?? null],
    ["Organizer", details.organizer ?? null],
    ["Contact", details.contact ?? null],
  ];

  // Native modality keeps the page inert until AnimatePresence finishes the exit.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useLayoutEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const resume = lenis && !lenis.isStopped;
    document.body.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (resume) lenis.start();
    };
  }, [lenis]);

  // Switching between the file and the full poster starts at the top and focuses the control that switches back.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    bodyRef.current?.scrollTo({ top: 0 });
    (posterView ? backButton : posterButton).current?.focus({ preventScroll: true });
  }, [posterView]);

  const copyUpiId = async (upiId: string) => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return <dialog ref={dialogRef} className="payment-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}
    onCancel={e => { e.preventDefault(); if (posterView) setPosterView(false); else onClose(); }}>
    <motion.div className="evd-overlay" data-category={event.category}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .18 }}
      onMouseDown={mouseEvent => { if (mouseEvent.target === mouseEvent.currentTarget) onClose(); }}>
      <motion.article className="evd-panel"
        initial={reducedMotion ? false : { opacity: 0, y: 28, scale: .97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: reducedMotion ? 0 : 18, scale: reducedMotion ? 1 : .98 }}
        transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 30 }}>

        <button type="button" onClick={onClose} aria-label="Close event details" className="evd-close"><X aria-hidden="true" size={22} /></button>

        <div ref={bodyRef} data-lenis-prevent className="evd-scroll">
          {posterView && poster ? <div className="evd-poster-view">
            <div className="evd-poster-bar">
              <button ref={backButton} type="button" className="evd-chip" onClick={() => setPosterView(false)}><ArrowLeft aria-hidden="true" size={16} /> Back to {event.title}</button>
              <a className="evd-chip" href={posterOriginal(poster)} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" size={15} /> Open original<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
            <h2 id={titleId} className="sr-only">{event.title} poster</h2>
            <p id={descriptionId} className="sr-only">Full event poster.</p>
            <img className="evd-poster-full" src={posterOriginal(poster)} alt={`${event.title} event poster for ENVI 9`} />
          </div> : <>
            {/* Hero: the event's card art, framed like the playing card on the page. */}
            <header className="evd-hero">
              {art && <img className="evd-hero-art" src={art.src} alt="" style={{ objectPosition: art.focus }} />}
              <span className="evd-corner" aria-hidden="true"><b>{file}</b>{suit}</span>
              <span className="evd-corner evd-corner-end" aria-hidden="true"><b>{file}</b>{suit}</span>
              <div className="evd-hero-text">
                <p className="evd-eyebrow">File {file} · {event.category} · {event.kind}</p>
                <h2 id={titleId} className="evd-title">{event.title}</h2>
                <p className="evd-status"><span aria-hidden="true" />{event.preview ? "Details pending" : "Details confirmed"}</p>
              </div>
            </header>

            <div className="evd-body">
              <div className="evd-main">
                <p id={descriptionId} className="evd-lead">{event.preview ? "The organizers will announce the format, objectives, rules and registration for this event soon." : event.description}</p>

                <dl className="evd-quick">{quick.map(({ icon: Icon, label, value }) => <div key={label}>
                  <dt><Icon aria-hidden="true" size={15} /> {label}</dt>
                  <dd>{value ?? <Pending />}</dd>
                </div>)}</dl>

                {canPay && event.payment ? <section className="evd-box evd-pay" aria-label="Payment">
                  <img src={event.payment.qrSrc} alt={`UPI payment QR code for ${event.title}`} />
                  <div>
                    <p>Pay in your UPI app. This site cannot verify a transaction.</p>
                    <p>Payee: <strong>{event.payment.payeeName}</strong></p>
                    <p className="evd-upi">UPI ID: <strong>{event.payment.upiId}</strong></p>
                    <button type="button" onClick={() => void copyUpiId(event.payment!.upiId)} className="evd-copy">Copy UPI ID</button>
                    <motion.p role="status" aria-live="polite" key={copyStatus} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .2 }} className="evd-copy-status">
                      {copyStatus === "copied" ? "UPI ID copied" : copyStatus === "error" ? "Copy unavailable; select the UPI ID above." : ""}
                    </motion.p>
                  </div>
                </section> : <section className="evd-box evd-register" aria-label="Registration">
                  <Ticket aria-hidden="true" size={22} />
                  <div><h3>Registration</h3><p>{event.preview ? "Registration is not open yet. Dates, fees and registration details are pending." : "Payment instructions will be posted when confirmed."}</p></div>
                </section>}

                <div className="evd-sections">
                  <section className="evd-box">
                    <h3>Objectives</h3>
                    {details.objectives?.length ? <ul className="evd-list">{details.objectives.map(o => <li key={o}>{o}</li>)}</ul> : <Pending>To be published</Pending>}
                    <h3>Eligibility</h3>
                    {details.eligibility ? <p>{details.eligibility}</p> : <Pending>To be published</Pending>}
                  </section>
                  <section className="evd-box">
                    <h3>Rules and regulations</h3>
                    {rules.length ? <ol className="evd-list">{rules.map((rule, index) => <li key={`${event.id}-rule-${index}`}>{rule}</li>)}</ol> : <Pending>Published with the programme</Pending>}
                  </section>
                </div>

                <section className="evd-facts-wrap" aria-label="Facts on file">
                  <h3>Facts on file</h3>
                  <dl className="evd-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? <Pending />}</dd></div>)}</dl>
                </section>
              </div>

              {poster && <aside className="evd-side">
                <button ref={posterButton} type="button" className="evd-poster" onClick={() => setPosterView(true)}>
                  <img src={poster} alt={`${event.title} event poster for ENVI 9`} width={900} height={1200} />
                  <span className="evd-poster-hint"><Maximize2 aria-hidden="true" size={14} /> View full poster</span>
                </button>
              </aside>}
            </div>
          </>}
        </div>
      </motion.article>
    </motion.div>
  </dialog>;
}
