import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase";
import { formatEuroCents, SHOP_BRAND } from "@/lib/shop-pricing";
import type { ShopOrder, ShopProduct, ShopProductSpec, ShopSettings } from "@/types/content";

export { SHOP_BRAND };

export const SHOP_PROMISES = [
  {
    title: "Oplage van vijftig",
    body: "Kleine series. Uitverkocht is wachten op de volgende oplage, niet bijbestellen."
  },
  {
    title: "Handgeschreven kaartje",
    body: "Je eigen woorden, met de hand geschreven en gratis meegestuurd."
  },
  {
    title: "Onbedrukte doos",
    body: "Geen reclame op de deurmat. De factuur gaat naar jou, niet mee in het pakket."
  }
] as const;

export const SHOP_GIFT_POINTS = [
  "Schrijf je eigen boodschap; wij zetten hem met de hand op het kaartje.",
  "Rechtstreeks naar de ontvanger sturen kan; jouw naam blijft erop staan.",
  "Twijfel je over het moment? Een kaars doet het ook maanden later nog."
] as const;

export const SHOP_VALUES = [
  {
    title: "Vijftig per serie",
    body: "Vijftig kaarsensets, vijftig sleutelhangers, vijftig shoppers. Daarna stopt het tot de volgende oplage."
  },
  {
    title: "Opbrengst terug",
    body: "Een deel gaat naar het maken van de podcast en het onderhouden van de community. Luisteren blijft gratis."
  },
  {
    title: "Zonder urgentie",
    body: "Geen aftelklokken, geen rode stickers. Neem de tijd; dat past beter bij waar dit over gaat."
  }
] as const;

export const SHOP_PODCAST_THEMES = [
  "Rouw",
  "Gemis",
  "Herinneringen",
  "Liefde",
  "Schuld",
  "Verder moeten",
  "Broers en zussen",
  "Relaties",
  "Werk",
  "Feestdagen",
  "Rituelen",
  "Hulp vragen"
] as const;

export const SHOP_FAQS = [
  {
    question: "Wat is Stuk voor Stuk?",
    answer:
      "Stuk voor Stuk is de winkel van Stuk Verdriet, de Nederlandse podcast en community over rouw, verlies, herinneringen, liefde en gemis. We maken kleine series kaarsen, sleutelhangers en shoppers. Een deel van de opbrengst gaat naar de podcast en de SNAAR-community."
  },
  {
    question: "Voor wie is deze collectie bedoeld?",
    answer:
      "Voor ouders die een kind verloren, en voor iedereen die rouwt om een dierbare. Net zo goed voor vrienden, collega's of familie die iets willen geven zonder de juiste woorden te hebben."
  },
  {
    question: "Hoe lang branden de kaarsen?",
    answer:
      "De keramieken kaarsen branden ongeveer 35 uur, de glazen kaarsen ongeveer 28 uur. Ze zijn gegoten van sojawas met een katoenen lont, zonder parafine."
  },
  {
    question: "Welke geuren zijn er?",
    answer:
      "Drie geuren, elk horend bij een thema uit de podcast: Herinnering (ceder, vetiver, een vleug rook), Gemis (vijgenblad en groene mandarijn) en Licht (bergamot, witte thee, zacht hout)."
  },
  {
    question: "Kan ik een rouwcadeau rechtstreeks laten bezorgen?",
    answer:
      "Ja. Je vult bij het afrekenen het adres van de ontvanger in en schrijft je eigen boodschap op het kaartje. De doos is onbedrukt en de factuur gaat naar jou, niet mee in het pakket."
  },
  {
    question: 'Wat betekent "oplage van vijftig"?',
    answer:
      "Van elk item maken we vijftig stuks. Is een serie uitverkocht, dan wachten we tot de volgende oplage in plaats van bij te bestellen uit voorraad."
  },
  {
    question: "Waar gaat de opbrengst naartoe?",
    answer:
      "Een deel van de opbrengst gaat naar het maken van de podcast en het onderhouden van de community rond Stuk Verdriet. De podcast blijft gratis te beluisteren, zonder betaald abonnement."
  },
  {
    question: "Hoe snel wordt er verzonden?",
    answer:
      "Binnen Nederland twee tot vier werkdagen, omdat elk kaartje met de hand wordt geschreven. Verzending kost € 4,95 en is gratis vanaf € 45."
  }
] as const;

export const fallbackShopSettings: ShopSettings = {
  id: "main",
  eyebrow: "De winkel van Stuk Verdriet",
  title: "Stukje bij beetje van betekenis.",
  intro:
    "Kaarsen, een sleutelhanger en een shopper in oplages van vijftig. Een deel van de opbrengst gaat terug naar de podcast en de community.",
  service_points: ["Oplage van vijftig", "Handgeschreven kaartje", "Onbedrukte doos"],
  checkout_note: "Verzending binnen Nederland € 4,95 — gratis vanaf € 45."
};

export const fallbackShopProducts: ShopProduct[] = [
  {
    id: "trio-keramiek",
    title: "Trio Herinnering",
    slug: "trio-keramiek",
    subtitle: "Drie keramieken geurkaarsen · ceder, vetiver, een vleug rook",
    edition_label: "Oplage van 50 sets",
    category: "kaarsen",
    description:
      "Handgegoten sojawas in keramiek met matte glazuur, in dennengroen, saliegroen en zand. De potjes zijn na gebruik te spoelen en blijven staan als vaasje of penhouder. Elk potje draagt het merkteken in reliëf; de banderol is van gerecycled papier.",
    short_description:
      "Drie keramieken geurkaarsen van sojawas in donkergroen, saliegroen en zand. Brandduur circa 35 uur per kaars.",
    image_url: "/stuk-voor-stuk/kaarsen-keramiek.webp",
    image_alt:
      "Drie keramieken geurkaarsen in donkergroen, saliegroen en zand met geëmbosseerd merkteken, naast een kraftpapieren doos.",
    specs: [
      { label: "Inhoud", value: "3 × 180 g sojawas" },
      { label: "Brandduur", value: "± 35 uur per kaars" },
      { label: "Lont", value: "Katoen, zonder loodkern" },
      { label: "Potje", value: "Keramiek, 8 cm hoog" },
      { label: "Oplage", value: "50 sets" }
    ],
    price_cents: 3950,
    currency: "eur",
    inventory_count: 50,
    stripe_price_id: null,
    stripe_product_id: null,
    status: "published",
    featured: true,
    sort_order: 1
  },
  {
    id: "trio-glas",
    title: "Trio Licht",
    slug: "trio-glas",
    subtitle: "Geurkaarsen in glas met eikenhouten schaal · bergamot, witte thee",
    edition_label: "Oplage van 50 sets",
    category: "kaarsen",
    description:
      "Matglazen houders met een etiket in saliegroen, op een schaal van massief eiken. De geur is bewust zacht: hij vult de kamer niet, hij houdt je gezelschap. De schaal vangt was op en blijft bruikbaar als dienblaadje.",
    short_description:
      "Drie geurkaarsen in matglas op een eikenhouten schaal, in een geschenkdoos. Brandduur circa 28 uur per kaars.",
    image_url: "/stuk-voor-stuk/kaarsen-glas.webp",
    image_alt: "Drie geurkaarsen in matglas op een eikenhouten schaal, met geschenkdoos en dennentakjes.",
    specs: [
      { label: "Inhoud", value: "3 × 140 g sojawas" },
      { label: "Brandduur", value: "± 28 uur per kaars" },
      { label: "Schaal", value: "Eiken, 30 × 11 cm" },
      { label: "Verpakking", value: "Geschenkdoos met lint" },
      { label: "Oplage", value: "50 sets" }
    ],
    price_cents: 3450,
    currency: "eur",
    inventory_count: 50,
    stripe_price_id: null,
    stripe_product_id: null,
    status: "published",
    featured: false,
    sort_order: 2
  },
  {
    id: "geschenkdoos",
    title: "Geschenkdoos Gemis",
    slug: "geschenkdoos",
    subtitle: "Drie kaarsen en een messing kaarsenschaar · vijgenblad, groene mandarijn",
    edition_label: "Oplage van 50 dozen",
    category: "geschenk",
    description:
      "Een stevige doos met magneetsluiting en het merkteken in goudfolie, gevoerd met wolvilt. Binnenin drie keramieken kaarsen in donkergroen, crème en taupe, plus een messing kaarsenschaar. Onder het deksel zit een vak voor het handgeschreven kaartje.",
    short_description:
      "Luxe geschenkdoos met gouden folieopdruk, drie keramieken kaarsen en een messing kaarsenschaar. Rouwcadeau om rechtstreeks te laten bezorgen.",
    image_url: "/stuk-voor-stuk/geschenkdoos.webp",
    image_alt:
      "Donkergroene geschenkdoos met gouden merkteken, geopend met drie keramieken kaarsen en een messing kaarsenschaar.",
    specs: [
      { label: "Inhoud", value: "3 × 180 g sojawas" },
      { label: "Extra", value: "Messing kaarsenschaar" },
      { label: "Doos", value: "32 × 21 × 9 cm, magneetsluiting" },
      { label: "Kaartje", value: "Handgeschreven, gratis" },
      { label: "Oplage", value: "50 dozen" }
    ],
    price_cents: 5950,
    currency: "eur",
    inventory_count: 50,
    stripe_price_id: null,
    stripe_product_id: null,
    status: "published",
    featured: true,
    sort_order: 3
  },
  {
    id: "sleutelhanger",
    title: "Sleutelhanger SNAAR",
    slug: "sleutelhanger",
    subtitle: "Zacht email op geborsteld metaal",
    edition_label: "Oplage van 50 stuks",
    category: "aandenken",
    description:
      "Zacht-emaille sleutelhanger met het merkteken: de gebroken hart-microfoon met vingerafdruk. Saliegroen email in geborsteld metaal, met een gesoldeerde ring. Komt op een kaartje van gerecycled papier met „Je staat er niet alleen voor” op de achterkant.",
    short_description:
      "Emaille sleutelhanger met het logo van Stuk Verdriet in saliegroen op geborsteld metaal, op een kaartje van gerecycled papier.",
    image_url: "/stuk-voor-stuk/sleutelhanger.webp",
    image_alt:
      "Emaille sleutelhanger met het merkteken van Stuk Verdriet in saliegroen op geborsteld metaal, op een kaartje van gerecycled papier.",
    specs: [
      { label: "Formaat", value: "38 × 52 mm" },
      { label: "Materiaal", value: "Zacht email, vernikkeld messing" },
      { label: "Ring", value: "25 mm, gesoldeerd" },
      { label: "Kaartje", value: "Gerecycled papier" },
      { label: "Oplage", value: "50 stuks" }
    ],
    price_cents: 950,
    currency: "eur",
    inventory_count: 50,
    stripe_price_id: null,
    stripe_product_id: null,
    status: "published",
    featured: false,
    sort_order: 4
  },
  {
    id: "shopper",
    title: "Canvas shopper",
    slug: "shopper",
    subtitle: "Katoenen tas met merkteken in dennengroen",
    edition_label: "Oplage van 50 stuks",
    category: "aandenken",
    description:
      "Zware katoenen canvas in natuurkleur, met het merkteken in dennengroen zeefdruk. Verstevigde hengsels van 65 cm, een binnenvak voor sleutels en telefoon, en een platte bodem zodat de tas rechtop blijft staan. Wasbaar op 30 graden.",
    short_description:
      "Stevige katoenen shopper met het logo in dennengroen, met lange hengsels en een binnenvak.",
    image_url: "/stuk-voor-stuk/shopper.webp",
    image_alt: "Natuurkleurige canvas shopper met het merkteken van Stuk Verdriet in dennengroen, met lange hengsels.",
    specs: [
      { label: "Formaat", value: "38 × 42 cm, bodem 12 cm" },
      { label: "Materiaal", value: "Canvas 340 g/m², katoen" },
      { label: "Hengsels", value: "65 cm, verstevigd" },
      { label: "Druk", value: "Zeefdruk, dennengroen" },
      { label: "Oplage", value: "50 stuks" }
    ],
    price_cents: 1950,
    currency: "eur",
    inventory_count: 50,
    stripe_price_id: null,
    stripe_product_id: null,
    status: "published",
    featured: false,
    sort_order: 5
  }
];

const fallbackBySlug = new Map(fallbackShopProducts.map((product) => [product.slug, product]));

function normalizeSpecs(raw: unknown, fallback?: ShopProductSpec[] | null): ShopProductSpec[] {
  if (Array.isArray(raw)) {
    const parsed = raw
      .map((entry) => {
        if (entry && typeof entry === "object" && "label" in entry && "value" in entry) {
          return { label: String(entry.label), value: String(entry.value) };
        }
        if (Array.isArray(entry) && entry.length >= 2) {
          return { label: String(entry[0]), value: String(entry[1]) };
        }
        return null;
      })
      .filter((entry): entry is ShopProductSpec => Boolean(entry?.label && entry?.value));
    if (parsed.length > 0) return parsed;
  }
  return fallback ?? [];
}

function hydrateProduct(row: ShopProduct): ShopProduct {
  const fallback = fallbackBySlug.get(row.slug);
  return {
    ...row,
    subtitle: row.subtitle ?? fallback?.subtitle ?? row.short_description ?? null,
    edition_label: row.edition_label ?? fallback?.edition_label ?? "Oplage van 50",
    category: row.category ?? fallback?.category ?? "aandenken",
    image_alt: row.image_alt ?? fallback?.image_alt ?? `Productfoto van ${row.title}`,
    specs: normalizeSpecs(row.specs, fallback?.specs)
  };
}

export function formatShopPrice(priceCents: number, currency = "eur") {
  if (currency.toLowerCase() === "eur") {
    return formatEuroCents(priceCents);
  }
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: currency.toUpperCase()
  }).format(priceCents / 100);
}

export async function getPublishedShopProducts(): Promise<ShopProduct[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return fallbackShopProducts;

  const { data, error } = await supabase
    .from("shop_products")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data?.length) return fallbackShopProducts;

  const rows = (data as ShopProduct[]).map(hydrateProduct);
  // Prefer the curated Stuk voor Stuk collection if the database still only holds legacy seed items.
  const hasCuratedCollection = rows.some((row) => fallbackBySlug.has(row.slug));
  return hasCuratedCollection ? rows.filter((row) => fallbackBySlug.has(row.slug) || row.sort_order <= 20) : fallbackShopProducts;
}

export async function getPublishedShopProductBySlug(slug: string): Promise<ShopProduct | null> {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  const products = await getPublishedShopProducts();
  return products.find((product) => product.slug === normalized || product.id === normalized) ?? null;
}

export async function getRelatedShopProducts(slug: string, limit = 3): Promise<ShopProduct[]> {
  const products = await getPublishedShopProducts();
  return products.filter((product) => product.slug !== slug).slice(0, limit);
}

export async function getShopSettings(): Promise<ShopSettings> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return fallbackShopSettings;

  const { data, error } = await supabase.from("shop_settings").select("*").eq("id", "main").maybeSingle();
  if (error || !data) return fallbackShopSettings;
  return data as ShopSettings;
}

export async function getAdminShopProducts() {
  const admin = createSupabaseAdminClient();
  if (!admin) return fallbackShopProducts;

  const { data, error } = await admin
    .from("shop_products")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return fallbackShopProducts;
  return ((data ?? []) as ShopProduct[]).map(hydrateProduct);
}

export async function getAdminShopOrders() {
  const admin = createSupabaseAdminClient();
  if (!admin) return [] as ShopOrder[];

  const { data, error } = await admin
    .from("shop_orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) return [];
  return (data ?? []) as ShopOrder[];
}

export async function getAdminShopSettings() {
  const admin = createSupabaseAdminClient();
  if (!admin) return fallbackShopSettings;

  const { data, error } = await admin.from("shop_settings").select("*").eq("id", "main").maybeSingle();
  if (error || !data) return fallbackShopSettings;
  return data as ShopSettings;
}
