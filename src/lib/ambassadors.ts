export type AmbassadorLogo = {
  name: string;
  image: string;
  /** Volledige https-link. Laat leeg zolang de URL nog niet bevestigd is: het logo wordt dan zonder link getoond. */
  website?: string;
  /**
   * Optische correctie. Logo's met veel witruimte in het bestand ogen te klein in een
   * even groot kader; met een waarde boven 1 vullen ze hun plek weer gelijkwaardig.
   */
  scale?: number;
};

/**
 * Voeg toekomstige ambassadeurs hier toe. Gebruik bij voorkeur een transparant
 * SVG- of WebP-logo en een volledige https-link.
 */
export const ambassadorLogos: AmbassadorLogo[] = [
  { name: "Uitgeverij Volt", image: "/img/Sponsors/volt.png" },
  { name: "AYA Fonds", image: "/img/Sponsors/aya-fonds-visual.jpg", website: "https://ayafonds.nl/", scale: 1.32 },
  { name: "Tuincentrum Leurs", image: "/img/Sponsors/leurs.png", scale: 1.12 },
  { name: "MNRV", image: "/img/Sponsors/mnrv.png", website: "https://mnrv.nl", scale: 1.15 },
  { name: "Vullings Media", image: "/img/Sponsors/vullingsmedia.png" }
];
