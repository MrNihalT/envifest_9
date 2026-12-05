import { useLayoutEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { Spade, Ticket, X } from "lucide-react";
import type { Envi9Event } from "../data/types";

interface EventQRModalProps {
  event: Envi9Event | null;
  onClose: () => void;
}

/** Event detail preview and, when approved data exists, static payment instructions. */
export function EventQRModal({ event, onClose }: EventQRModalProps) {
  return createPortal(
    <AnimatePresence>
      {event && <PaymentDialog key={event.id} event={event} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function PaymentDialog({ event, onClose }: { event: Envi9Event; onClose: () => void }) {
  const lenis = useLenis();
  const reducedMotion = useReducedMotion() === true;
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const canPay = !event.preview && Boolean(event.payment?.qrSrc && event.payment.upiId && event.payment.payeeName && event.fee.trim());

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

  const copyUpiId = async (upiId: string) => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  };

  return (
    <dialog ref={dialogRef} className="payment-dialog" aria-labelledby={titleId}
      aria-describedby={descriptionId} onCancel={e => { e.preventDefault(); onClose(); }}>
        <motion.div
          key={event.id}
          className="event-dialog-overlay fixed inset-0 z-[100] flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          onMouseDown={(mouseEvent) => {
            if (mouseEvent.target === mouseEvent.currentTarget) onClose();
          }}
        >
          <motion.section
            className="event-dialog-panel flex w-full max-w-xl flex-col overflow-hidden"
            initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : 16, scale: reducedMotion ? 1 : 0.98 }}
            transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 30 }}
          >
            <header className="event-dialog-header flex items-start justify-between gap-4 border-b">
              <div>
                <p className="event-dialog-eyebrow"><Spade aria-hidden="true" size={14}/> ENVI 9 / {event.category}</p>
                <h2 id={titleId} className="event-dialog-title">
                  {event.title}
                </h2>
              </div>
              <button type="button" onClick={onClose} aria-label="Close event details" className="event-dialog-close">
                <X aria-hidden="true" size={22}/>
              </button>
            </header>

            <div data-lenis-prevent className="event-dialog-body min-h-0 overflow-y-auto overscroll-contain">
              {!event.preview && event.poster && <div className="event-dialog-art"><img src={event.poster} alt=""/></div>}
              <p id={descriptionId} className="event-dialog-description">{event.description}</p>
              {!event.preview && <dl className="event-dialog-facts">
                <div><dt>Schedule</dt><dd>{event.day ? `Day ${event.day} · ${event.time}` : event.time}</dd></div>
                <div><dt>Venue</dt><dd>{event.venue}</dd></div>
                <div><dt>Fee</dt><dd>{event.fee}</dd></div>
              </dl>}

              {canPay && event.payment ? (
                <div className="mb-6 grid gap-5 sm:grid-cols-[180px_1fr] sm:items-center">
                  <img src={event.payment.qrSrc} alt={`UPI payment QR code for ${event.title}`} className="mx-auto aspect-square w-44 bg-white object-contain p-2" />
                  <div className="min-w-0 space-y-3">
                    <p className="text-sm text-white/80">Pay in your UPI app. This site cannot verify a transaction.</p>
                    <p className="text-sm text-white/75">Payee: <strong className="text-white">{event.payment.payeeName}</strong></p>
                    <p className="break-all text-sm text-white/75">UPI ID: <strong className="text-white">{event.payment.upiId}</strong></p>
                    <button type="button" onClick={() => void copyUpiId(event.payment!.upiId)} className="event-dialog-copy">
                      Copy UPI ID
                    </button>
                    <motion.p role="status" aria-live="polite" key={copyStatus} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} className="min-h-5 text-sm text-white/85">
                      {copyStatus === "copied" ? "UPI ID copied" : copyStatus === "error" ? "Copy unavailable; select the UPI ID above." : ""}
                    </motion.p>
                  </div>
                </div>
              ) : (
                <div className="event-registration-status">
                  <Ticket aria-hidden="true" size={21}/>
                  <div><h3>Registration</h3><p>{event.preview ? "Dates, fees and registration details are pending." : "Payment instructions will be posted when confirmed."}</p></div>
                </div>
              )}

              <h3 className="event-dialog-rules">Rules</h3>
              {event.rules.length > 0 ? (
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/80">
                  {event.rules.map((rule, index) => <li key={`${event.id}-rule-${index}`}>{rule}</li>)}
                </ul>
              ) : (
                <p className="text-sm text-white/70">Rules will be published when confirmed.</p>
              )}
            </div>
          </motion.section>
        </motion.div>
    </dialog>
  );
}
