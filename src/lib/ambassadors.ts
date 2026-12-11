export type AmbassadorLogo = {
  name: string;
  image: string;
  /** Volledige https-link naar de eigen website van de ambassadeur. */
  website: string;
  /**
   * Optische correctie. Logo's met veel witruimte in het bestand ogen te klein in een
   * even groot kader; met een waarde boven 1 vullen ze hun plek weer gelijkwaardig.
   */
  scale?: number;
};

/**
 * Voeg toekomstige ambassadeurs hier toe. Gebruik bij voorkeur een transparant
 * SVG- of WebP-logo en een volledige https-link. De ticker herhaalt deze lijst
 * zelf tot het lint ook op brede schermen gevuld is.
 */
export const ambassadorLogos: AmbassadorLogo[] = [
  {
    name: "Uitgeverij Volt",
    image: "/img/Sponsors/volt.png",
    website: "https://www.uitgeverijvolt.nl"
  },
  {
    name: "AYA Fonds",
    image: "/img/Sponsors/aya-fonds-visual.jpg",
    website: "https://www.ayafonds.nl",
    scale: 1.45
  },
  {
    name: "Tuincentrum Leurs",
    image: "/img/Sponsors/leurs.png",
    website: "https://www.leurs.nl",
    scale: 1.12
  },
  {
    name: "MNRV",
    image: "/img/Sponsors/mnrv.png",
    website: "https://mnrv.nl",
    scale: 1.15
  },
  {
    name: "Vullings Media",
    image: "/img/Sponsors/vullingsmedia.png",
    website: "https://www.vullingsmedia.nl"
  },
  {
    name: "Oogvoororen.nl",
    image: "/img/Sponsors/oogvoororen.png",
    website: "https://www.oogvoororen.nl"
  }
];
