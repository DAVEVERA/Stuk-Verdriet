"use client";

import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { site } from "@/lib/site";
import styles from "./page.module.css";

export function AmbassadorContactForm() {
  const [feedback, setFeedback] = useState("");

  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const organisation = String(formData.get("organisatie") ?? "").trim();
    const contactName = String(formData.get("naam") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const website = String(formData.get("website") ?? "").trim();
    const message = String(formData.get("bericht") ?? "").trim();
    const subject = `Ambassadeur worden - ${organisation}`;
    const body = [
      "Hallo Stuk Verdriet,",
      "",
      "Wij hebben interesse om ambassadeur te worden.",
      "",
      `Organisatie: ${organisation}`,
      `Contactpersoon: ${contactName}`,
      `E-mailadres: ${email}`,
      `Website: ${website || "Niet ingevuld"}`,
      "",
      "Toelichting:",
      message || "Geen aanvullende toelichting.",
      "",
      "Met vriendelijke groet,",
      contactName
    ].join("\n");

    setFeedback("Je e-mailprogramma wordt geopend met de aanvraag ingevuld.");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className={styles.form} onSubmit={prepareEmail}>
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
        <button className={styles.submitButton} type="submit">
          <Mail size={18} aria-hidden="true" /> Maak aanvraag klaar
        </button>
        <p>
          Na de klik opent je eigen e-mailprogramma. Er worden op deze pagina geen formuliergegevens opgeslagen.
        </p>
      </div>
      <p className={styles.feedback} role="status" aria-live="polite">{feedback}</p>
    </form>
  );
}
