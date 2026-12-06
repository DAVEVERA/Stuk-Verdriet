import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ambassadorLogos, type AmbassadorLogo } from "@/lib/ambassadors";
import styles from "./AmbassadorTicker.module.css";

/**
 * Hoe vaak de logolijst binnen één ronde wordt herhaald. Het lint moet ook op een
 * breed scherm volledig gevuld zijn; dezelfde logo's mogen daarin meerdere keren
 * voorkomen. Na elke herhaling volgt de uitnodiging om zelf ambassadeur te worden.
 */
const REPEATS_PER_RUN = 3;

type Cell = { kind: "logo"; logo: AmbassadorLogo } | { kind: "invite" };

const runCells: Cell[] = Array.from({ length: REPEATS_PER_RUN }).flatMap<Cell>(() => [
  ...ambassadorLogos.map((logo): Cell => ({ kind: "logo", logo })),
  { kind: "invite" }
]);

function TickerRun({ duplicate = false, inviteHref }: { duplicate?: boolean; inviteHref: string }) {
  return (
    <div className={styles.run} aria-hidden={duplicate ? "true" : undefined}>
      {runCells.map((cell, index) => {
        const key = `${duplicate ? "copy" : "run"}-${index}`;

        if (cell.kind === "invite") {
          return (
            <Link
              className={styles.invite}
              href={inviteHref}
              key={key}
              tabIndex={duplicate ? -1 : undefined}
            >
              <span className={styles.inviteLead}>Jouw logo hier?</span>
              <span className={styles.inviteCta}>Word ambassadeur</span>
            </Link>
          );
        }

        const { logo } = cell;

        return (
          <a
            className={styles.logoCell}
            href={logo.website}
            key={key}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={duplicate ? -1 : undefined}
            aria-label={`${logo.name}, ambassadeur van Stuk Verdriet`}
          >
            <Image
              src={logo.image}
              alt={logo.name}
              width={240}
              height={120}
              sizes="200px"
              style={{ "--logo-scale": logo.scale ?? 1 } as CSSProperties}
            />
          </a>
        );
      })}
    </div>
  );
}

export function AmbassadorTicker({
  labelledBy,
  className,
  title,
  intro,
  inviteHref = "/word-ambassadeur"
}: {
  labelledBy?: string;
  className?: string;
  /** Waar de uitnodigingstegel heen gaat. Op de ambassadeurspagina zelf: naar het formulier. */
  inviteHref?: string;
  /** Kop boven het lint. Laat weg wanneer de pagina zelf al een kop plaatst. */
  title?: string;
  /** Eén regel onder de kop. */
  intro?: string;
}) {
  const headingId = title ? "ambassador-ribbon-title" : undefined;

  return (
    <section
      className={`${styles.ribbon}${title ? ` ${styles.withHeader}` : ""}${className ? ` ${className}` : ""}`}
      aria-label={labelledBy || headingId ? undefined : "Ambassadeurs van Stuk Verdriet"}
      aria-labelledby={labelledBy ?? headingId}
    >
      {title ? (
        <header className={styles.header}>
          <h2 id={headingId}>{title}</h2>
          {intro ? <p>{intro}</p> : null}
        </header>
      ) : null}
      <div className={styles.lane}>
        <div className={styles.track}>
          <TickerRun inviteHref={inviteHref} />
          <TickerRun inviteHref={inviteHref} duplicate />
        </div>
      </div>
    </section>
  );
}
