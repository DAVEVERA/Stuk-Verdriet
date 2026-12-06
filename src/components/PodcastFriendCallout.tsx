"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { site } from "@/lib/site";
import styles from "./PodcastFriendCallout.module.css";

const friendMailHref = `mailto:${site.email}?subject=${encodeURIComponent("Ik wil Vriend worden van de podcast")}`;

export function PodcastFriendCallout() {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const triggerElement = triggerRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerElement?.focus();
    };
  }, [isOpen]);

  return (
    <>
      <div className={styles.callout}>
        <div className={styles.copy}>
          <h3>Vriend worden van de podcast?</h3>
          <p>Voor €10 per maand steun je de stichting en help je nieuwe verhalen hoorbaar te houden.</p>
        </div>
        <button ref={triggerRef} className={styles.moreButton} type="button" onClick={() => setIsOpen(true)}>
          Meer informatie
        </button>
      </div>

      {isOpen ? createPortal(
        <div className={styles.layer} role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <button className={styles.backdrop} type="button" aria-label="Sluit informatie" onClick={() => setIsOpen(false)} />
          <article className={styles.dialog}>
            <button
              ref={closeRef}
              className={styles.close}
              type="button"
              aria-label="Sluit informatie"
              onClick={() => setIsOpen(false)}
            >
              <X size={20} aria-hidden="true" />
            </button>
            <p className={styles.handwritten}>Blijf naast ons staan</p>
            <h2 id={titleId}>Vriend van de podcast</h2>
            <p className={styles.intro}>
              Met €10 per maand geef je Stuk Verdriet een vaste basis. Zo help je de stichting om
              gesprekken over rouw, verlies en verder leven aandachtig te blijven maken en delen.
            </p>
            <ul className={styles.facts}>
              <li><Check size={18} aria-hidden="true" /> Een vaste bijdrage van €10 per maand</li>
              <li><Check size={18} aria-hidden="true" /> Directe steun aan de podcast en de stichting erachter</li>
              <li><Check size={18} aria-hidden="true" /> Persoonlijk contact over aanmelden en de praktische afhandeling</li>
            </ul>
            <div className={styles.actions}>
              <a className={styles.mailLink} href={friendMailHref}>Ik wil Vriend worden</a>
              <small>We nemen persoonlijk contact met je op.</small>
            </div>
          </article>
        </div>,
        document.body
      ) : null}
    </>
  );
}
