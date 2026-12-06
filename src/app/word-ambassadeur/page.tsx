import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, BadgeCheck, Globe2, HeartHandshake, Mail, MessageSquare } from "lucide-react";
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

const processSteps = [
  {
    number: "01",
    icon: Mail,
    title: "Laat je gegevens achter",
    text: "Vul het korte formulier onderaan deze pagina in met jullie organisatienaam, contactpersoon en website. Vertel eventueel in een paar zinnen waarom de missie van Stuk Verdriet bij jullie past.",
    meta: "Vrijblijvend · Reactie binnen 2 werkdagen"
  },
  {
    number: "02",
    icon: MessageSquare,
    title: "Persoonlijke afstemming",
    text: "We nemen persoonlijk contact op om kort kennis te maken. Je stuurt jullie logo (bij voorkeur als SVG of PNG) en de gewenste websitelink door, en ontvangt een overzichtelijke factuur voor de eenmalige bijdrage van €250.",
    meta: "Eén factuur · Geen abonnement of verlenging"
  },
  {
    number: "03",
    icon: BadgeCheck,
    title: "Zichtbaar naast onze missie",
    text: "Zodra alles rond is, plaatsen we jullie logo op een vaste, gelijkwaardige plek in het ambassadeurslint op de website. Daarnaast ontvang je de digitale Stuk Verdriet-ambassadeursbadge voor jullie eigen website of kanalen.",
    meta: "Blijvende vermelding · Inclusief digitale badge"
  }
];

const processFacts = [
  "€250 eenmalige bijdrage",
  "Geen automatische verlenging",
  "Overzichtelijke factuur via de stichting"
];

export default function WordAmbassadeurPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="ambassador-title">
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.handwritten}>Een klein gebaar. Een blijvende plek.</p>
            <h1 id="ambassador-title">Word ambassadeur</h1>
            <p className={styles.heroLead}>
              Het ambassadeurschap is bedoeld voor organisaties die de missie van Stuk Verdriet
              onderschrijven en daar op een rustige, geloofwaardige manier naast willen staan.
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

      <section className={styles.valueSection} aria-label="Wat het ambassadeurschap oplevert">
        <div className={styles.valueInner}>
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
        <div className={styles.processContainer}>
          <div className={styles.processOverview}>
            <div className={styles.processIntro}>
              <p className={`${styles.handwritten} ${styles.handwrittenOnLight}`}>Persoonlijk geregeld</p>
              <h2 id="process-title">Zo werkt het</h2>
              <p className={styles.processLead}>
                Ambassadeur worden van Stichting Stuk Verdriet gaat zonder ingewikkelde contracten of
                commerciële druk. We houden het bewust persoonlijk, transparant en overzichtelijk: één
                eenmalige bijdrage, korte lijnen en een blijvende, rustige plek naast onze missie.
              </p>
              <p className={styles.processBody}>
                Met die steun maken we nieuwe podcastafleveringen mogelijk, houden we de SNAAR-community
                vrij toegankelijk en geven we jongeren, jongvolwassenen en naasten ruimte om eerlijk over
                rouw, verlies en verder leven te praten.
              </p>
              <ul className={styles.processFacts} aria-label="Kernpunten van het ambassadeurschap">
                {processFacts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>

            <figure className={styles.sponsorShowcase}>
              <div className={styles.sponsorMedia}>
                <Image
                  src="/img/AYAFonds/aya-banner.jpg"
                  alt="Vorige sponsors en partners: Tuincentrum Leurs, AYA Fonds en Vullings Media"
                  width={1024}
                  height={576}
                  sizes="(min-width: 960px) 520px, calc(100vw - 40px)"
                  className={styles.sponsorImage}
                />
              </div>
              <figcaption className={styles.sponsorCaption}>
                <span className={styles.sponsorEyebrow}>Zij gingen je voor</span>
                <p>
                  Partners zoals Tuincentrum Leurs, het AYA Fonds en Vullings Media hielpen eerder al mee
                  om Stuk Verdriet zichtbaar en hoorbaar te maken.
                </p>
              </figcaption>
            </figure>
          </div>

          <ol className={styles.processSteps}>
            {processSteps.map(({ number, icon: Icon, title, text, meta }) => (
              <li className={styles.stepCard} key={number}>
                <div className={styles.stepHeader}>
                  <span className={styles.stepNumber}>Stap {number}</span>
                  <span className={styles.stepIcon} aria-hidden="true">
                    <Icon size={20} strokeWidth={1.7} />
                  </span>
                </div>
                <h3>{title}</h3>
                <p className={styles.stepText}>{text}</p>
                <p className={styles.stepMeta}>{meta}</p>
              </li>
            ))}
          </ol>

          <div className={styles.processCtaBar}>
            <div>
              <h3>Liever eerst even kennismaken of iets afstemmen?</h3>
              <p>
                Stuur gerust een kort bericht via het formulier hieronder — we denken graag persoonlijk met
                je mee over wat past bij jullie organisatie.
              </p>
            </div>
            <a className={styles.processCtaButton} href="#interesse">
              Naar het formulier
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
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
