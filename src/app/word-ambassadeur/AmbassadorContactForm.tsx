"use client";

import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import styles from "./page.module.css";

export function AmbassadorContactForm() {
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const formData = new FormData(event.currentTarget);
    const organisation = String(formData.get("organisatie") ?? "").trim();
    const contactName = String(formData.get("naam") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const website = String(formData.get("website") ?? "").trim();
    const message = String(formData.get("bericht") ?? "").trim();
    const websiteField = String(formData.get("website_field") ?? "").trim();

    setSubmitting(true);
    setFeedback("");

    try {
      const response = await fetch("/api/ambassadeur-aanvraag", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          organisation,
          contactName,
          email,
          website,
          message,
          websiteField
        })
      });
      const result = await response.json() as { error?: string; success?: boolean };

      if (!response.ok || !result.success) {
        setFeedback(result.error || "De aanvraag kon niet worden verzonden.");
        return;
      }

      event.currentTarget.reset();
      setFeedback("Je aanvraag is verzonden naar info@stukverdriet.com.");
    } catch {
      setFeedback("De aanvraag kon niet worden verzonden. Probeer het later opnieuw.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submitRequest}>
      <input
        aria-hidden="true"
        autoComplete="off"
        className={styles.honeypot}
        name="website_field"
        tabIndex={-1}
        type="text"
      />
      <div className={styles.formGrid}>
        <label>
          Organisatienaam
          <input name="organisatie" autoComplete="organization" maxLength={120} required />
        </label>
        <label>
          Contactpersoon
          <input name="naam" autoComplete="name" maxLength={100} required />
        </label>
        <label>
          Zakelijk e-mailadres
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label>
          Website <span className={styles.optional}>(optioneel)</span>
          <input name="website" type="url" inputMode="url" placeholder="https://" autoComplete="url" maxLength={300} />
        </label>
      </div>
      <label>
        Vertel kort waarom jullie ambassadeur willen worden <span className={styles.optional}>(optioneel)</span>
        <textarea name="bericht" rows={5} maxLength={1200} />
      </label>
      <div className={styles.formFooter}>
        <button className={styles.submitButton} type="submit" disabled={submitting}>
          <Mail size={18} aria-hidden="true" /> {submitting ? "Aanvraag verzenden..." : "Verstuur aanvraag"}
        </button>
        <p>
          De aanvraag wordt rechtstreeks verzonden naar info@stukverdriet.com.
        </p>
      </div>
      <p className={styles.feedback} role="status" aria-live="polite">{feedback}</p>
    </form>
  );
}
