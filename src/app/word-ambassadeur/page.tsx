import type { Metadata } from "next";
import { BadgeCheck, Globe2, HeartHandshake } from "lucide-react";
import { AmbassadorTicker } from "@/components/AmbassadorTicker";
import { AmbassadorContactForm } from "./AmbassadorContactForm";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Word ambassadeur",
  description: "Word zakelijk ambassadeur van Stichting Stuk Verdriet en steun de podcast met een eenmalige bijdrage van €250.",
  alternates: {
    canonical: "/word-ambassadeur"
  }
};

const benefits = [
  {
    icon: Globe2,
    title: "Zichtbaar op de website",
    text: "Jullie logo krijgt een vaste plek in het doorlopende ambassadeurslint, met een link naar de eigen website."
  },
  {
    icon: HeartHandshake,
    title: "Een concrete bijdrage",
    text: "Met één bijdrage steun je de stichting en help je om verhalen over rouw, verlies en verder leven hoorbaar te houden."
  },
  {
    icon: BadgeCheck,
    title: "Ambassadeursbadge",
    text: "Je ontvangt een digitale Stuk Verdriet-ambassadeursbadge voor gebruik op je eigen website of sociale kanalen."
  }
];

export default function WordAmbassadeurPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="ambassador-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.handwritten}>Maak ruimte voor verhalen die gehoord mogen worden</p>
            <h1 id="ambassador-title">Word ambassadeur</h1>
            <p className={styles.heroLead}>
              Laat als organisatie zien dat verdriet er mag zijn. Met jullie steun blijft Stuk Verdriet
              een plek voor eerlijke gesprekken, herkenning en verbinding.
            </p>
          </div>
          <aside className={styles.offer} aria-label="Ambassadeursbijdrage">
            <p className={styles.offerLabel}>Zakelijk ambassadeurschap</p>
            <div className={styles.price}><strong>€250</strong><span>eenmalig</span></div>
            <p>Inclusief logo in het ambassadeurslint, websitevermelding en een digitale badge.</p>
            <a className={styles.heroButton} href="#interesse">Toon interesse</a>
          </aside>
        </div>
      </section>

      <section className={styles.valueSection} aria-labelledby="value-title">
        <div className={styles.valueInner}>
          <header className={styles.valueHeader}>
            <p className={styles.handwritten}>Samen zichtbaar betrokken</p>
            <div className={styles.valueHeaderGrid}>
              <h2 id="value-title">Een klein gebaar. Een blijvende plek.</h2>
              <p>
                Het ambassadeurschap is bedoeld voor organisaties die de missie van Stuk Verdriet
                onderschrijven en daar op een rustige, geloofwaardige manier naast willen staan.
              </p>
            </div>
          </header>
          <div className={styles.benefits}>
            {benefits.map(({ icon: Icon, title, text }) => (
              <article className={styles.benefit} key={title}>
                <span className={styles.benefitIcon} aria-hidden="true">
                  <Icon size={23} strokeWidth={1.65} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.tickerSection} aria-labelledby="ticker-title">
        <header className={styles.tickerHeader}>
          <h2 id="ticker-title">Jullie logo reist mee</h2>
          <p>
            Alle ambassadeurs krijgen een gelijkwaardige plaats in dit rustige, doorlopende lint.
            Nieuwe logo&apos;s kunnen later eenvoudig worden toegevoegd.
          </p>
        </header>
        <AmbassadorTicker labelledBy="ticker-title" inviteHref="#interesse" />
      </section>

      <section className={styles.process} aria-labelledby="process-title">
        <header className={`${styles.sectionHeading} ${styles.processInner}`}>
          <p className={styles.handwritten}>Persoonlijk geregeld</p>
          <h2 id="process-title">Zo werkt het</h2>
        </header>
        <div className={styles.processInner}>
          <article className={styles.step}>
            <span className={styles.stepNumber}>1</span>
            <h3>Laat je gegevens achter</h3>
            <p>Vertel kort wie jullie zijn en waarom de missie van Stuk Verdriet past.</p>
          </article>
          <article className={styles.step}>
            <span className={styles.stepNumber}>2</span>
            <h3>Stem de vermelding af</h3>
            <p>We nemen persoonlijk contact op over het logo, de link en de eenmalige bijdrage.</p>
          </article>
          <article className={styles.step}>
            <span className={styles.stepNumber}>3</span>
            <h3>Word zichtbaar ambassadeur</h3>
            <p>Na afstemming plaatsen we het logo in het lint en ontvang je de digitale badge.</p>
          </article>
        </div>
      </section>

      <section className={styles.contact} id="interesse" aria-labelledby="contact-title">
        <div className={styles.contactCopy}>
          <p className={styles.handwritten}>Kennismaken?</p>
          <h2 id="contact-title">Laat van je horen</h2>
          <p>
            Vul het formulier in. Je e-mailprogramma maakt daarna een complete aanvraag klaar,
            zodat je precies ziet wat er wordt verzonden.
          </p>
        </div>
        <AmbassadorContactForm />
      </section>
    </main>
  );
}
