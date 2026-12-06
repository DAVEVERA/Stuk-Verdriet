import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ambassadorLogos, type AmbassadorLogo } from "@/lib/ambassadors";
import styles from "./AmbassadorTicker.module.css";

type PlaceholderItem = { name: string; placeholder: true };

const placeholderItems: PlaceholderItem[] = Array.from({ length: 4 }, (_, index) => ({
  name: `Ambassadeursplek ${index + 1}`,
  placeholder: true
}));

function LogoMark({ logo }: { logo: AmbassadorLogo }) {
  return (
    <Image
      src={logo.image}
      alt={logo.name}
      width={240}
      height={120}
      sizes="200px"
      style={{ "--logo-scale": logo.scale ?? 1 } as CSSProperties}
    />
  );
}

function TickerGroup({ duplicate = false }: { duplicate?: boolean }) {
  const items: Array<AmbassadorLogo | PlaceholderItem> = ambassadorLogos.length ? ambassadorLogos : placeholderItems;

  return (
    <div className={styles.group} aria-hidden={duplicate ? "true" : undefined}>
      {items.map((item, index) => {
        if (!("placeholder" in item)) {
          const key = `${duplicate ? "copy" : "original"}-${item.name}`;

          if (!item.website) {
            return (
              <span className={styles.logoItem} key={key}>
                <LogoMark logo={item} />
              </span>
            );
          }

          return (
            <a
              className={`${styles.logoItem} ${styles.logoLink}`}
              href={item.website}
              key={key}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={duplicate ? -1 : undefined}
              aria-label={`${item.name}, ambassadeur van Stuk Verdriet`}
            >
              <LogoMark logo={item} />
            </a>
          );
        }

        return (
          <Link
            className={styles.placeholder}
            href="/word-ambassadeur"
            key={`${duplicate ? "copy" : "original"}-${index}`}
            tabIndex={duplicate ? -1 : undefined}
            aria-label="Lees hoe je ambassadeur van Stuk Verdriet wordt"
          >
            <span className={styles.placeholderMark} aria-hidden="true">SV</span>
            <span className={styles.placeholderCopy}>
              <strong>Word ambassadeur</strong>
              <span>Jouw logo kan hier staan</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function AmbassadorTicker({ labelledBy, className }: { labelledBy?: string; className?: string }) {
  return (
    <section
      className={`${styles.ribbon}${className ? ` ${className}` : ""}`}
      aria-label={labelledBy ? undefined : "Ambassadeurs van Stuk Verdriet"}
      aria-labelledby={labelledBy}
    >
      <div className={styles.track}>
        <TickerGroup />
        <TickerGroup duplicate />
      </div>
    </section>
  );
}
