import { danielaStory, susanStory, type StoryBlock } from "@/lib/stories";

export type BoardIntro = {
  /** Tekst op de knop onder de bestuurskaart. */
  triggerLabel: string;
  /** Kleine regel boven de naam in de pop-out. */
  kicker: string;
  /** Naam in de pop-out; mag voluit. */
  title: string;
  /** Eén regel die vertelt waar de tekst over gaat. */
  deck: string;
  blocks: StoryBlock[];
};

/**
 * De eigen tekst van elk bestuurslid, getoond in een pop-out op "Wie zijn wij".
 * De sleutel is de voornaam zoals die op de bestuurskaart staat, in kleine letters.
 * Susan en Daniela delen hier hun verhaal van de homepage, zodat die tekst op één plek staat.
 */
export const boardIntros: Record<string, BoardIntro> = {
  susan: {
    triggerLabel: "Susans verhaal",
    kicker: "Voorzitter",
    title: "Susan Mathijssen",
    deck: "Over Eva, moederliefde, rouw en zoeken naar houvast wanneer niets nog vanzelfsprekend voelt.",
    blocks: susanStory
  },
  daniela: {
    triggerLabel: "Daniela's verhaal",
    kicker: "Secretaris",
    title: "Daniela",
    deck: "Over Tycho, rouw, liefde, lichtpuntjes en het voortzetten van wat hij in beweging bracht.",
    blocks: danielaStory
  },
  marleen: {
    triggerLabel: "Marleen stelt zich voor",
    kicker: "Penningmeester",
    title: "Marleen",
    deck: "Over herkenning, verbinding en het zorgvuldig organiseren van de financiën.",
    blocks: [
      {
        type: "intro",
        text: "Ik ben Marleen, penningmeester van Stuk Verdriet."
      },
      {
        text: "Ik vind het belangrijk dat mensen die met verdriet te maken krijgen ruimte vinden voor herkenning en verbinding. Daar draag ik graag aan bij."
      },
      {
        text: "Als penningmeester help ik achter de schermen de financiën goed en zorgvuldig te organiseren, zodat Stuk Verdriet zich kan blijven inzetten voor wat echt belangrijk is."
      }
    ]
  }
};

export function getBoardIntro(name: string): BoardIntro | null {
  return boardIntros[name.trim().toLowerCase()] ?? null;
}
