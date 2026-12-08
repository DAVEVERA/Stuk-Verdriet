import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  getPublishedShopProducts,
  SHOP_BRAND,
  SHOP_FAQS,
  SHOP_GIFT_POINTS,
  SHOP_PODCAST_THEMES,
  SHOP_PROMISES,
  SHOP_VALUES
} from "@/lib/shop";
import { canonicalSiteUrl } from "@/lib/site";
import { ShopCollectionGrid, WaitlistForm } from "@/features/shop/ShopHomeClient";

export const metadata: Metadata = {
  title: "Stuk voor Stuk — De winkel van Stuk Verdriet",
  description:
    "Geurkaarsen, sleutelhangers en shoppers in oplages van vijftig. Een rouwcadeau met gratis handgeschreven kaartje in een onbedrukte doos. Een deel van de opbrengst gaat naar de Stuk Verdriet podcast en community.",
  alternates: {
    canonical: "/shop"
  },
  openGraph: {
    title: "Stuk voor Stuk — De winkel van Stuk Verdriet",
    description:
      "Stukje bij beetje van betekenis. Kaarsen, een sleutelhanger en een shopper in oplages van vijftig.",
    url: `${canonicalSiteUrl}/shop`,
    images: ["/stuk-voor-stuk/hero-wide.webp"],
    locale: "nl_NL",
    type: "website"
  }
};

export default async function ShopPage() {
  const products = await getPublishedShopProducts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": `${canonicalSiteUrl}/shop#store`,
        name: SHOP_BRAND.name,
        url: `${canonicalSiteUrl}/shop`,
        email: SHOP_BRAND.email,
        inLanguage: "nl-NL",
        slogan: `${SHOP_BRAND.slogan} ${SHOP_BRAND.headline}`,
        description:
          "Winkel van de Nederlandse rouwpodcast Stuk Verdriet: geurkaarsen, sleutelhangers en shoppers in oplages van 50. Een rouwcadeau voor ouders die een kind verloren en voor iedereen die rouwt.",
        parentOrganization: {
          "@type": "Organization",
          name: "Stuk Verdriet",
          url: canonicalSiteUrl
        },
        areaServed: {
          "@type": "Country",
          name: "Nederland"
        }
      },
      {
        "@type": "ItemList",
        name: "Collectie Stuk voor Stuk",
        itemListElement: products.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: product.title,
            url: `${canonicalSiteUrl}/shop/${product.slug}`,
            image: product.image_url ? `${canonicalSiteUrl}${product.image_url}` : undefined,
            description: product.short_description ?? product.description ?? undefined,
            brand: {
              "@type": "Brand",
              name: SHOP_BRAND.name
            },
            offers: {
              "@type": "Offer",
              url: `${canonicalSiteUrl}/shop/${product.slug}`,
              price: (product.price_cents / 100).toFixed(2),
              priceCurrency: (product.currency || "EUR").toUpperCase(),
              availability:
                product.inventory_count === 0
                  ? "https://schema.org/OutOfStock"
                  : "https://schema.org/InStock"
            }
          }
        }))
      },
      {
        "@type": "FAQPage",
        mainEntity: SHOP_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer
          }
        }))
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="svs-hero" aria-label="Welkom bij Stuk voor Stuk">
        <picture>
          <source media="(min-width:768px)" srcSet="/stuk-voor-stuk/hero-wide.webp" />
          <img
            src="/stuk-voor-stuk/hero-tall.webp"
            alt="Twee handen om een brandende keramieken kaars op een saliegroen linnen tafelkleed, met gedroogde eucalyptus ernaast."
            width={1800}
            height={1013}
            fetchPriority="high"
          />
        </picture>
        <div className="svs-veil" aria-hidden="true" />
        <div className="svs-inner svs-wrap">
          <div className="svs-copy">
            <p className="svs-label svs-eyebrow">{SHOP_BRAND.subtitle}</p>
            <h1 className="svs-t-xl">{SHOP_BRAND.headline}</h1>
            <span className="svs-script">{SHOP_BRAND.slogan}</span>
            <p className="svs-body-l">
              Kaarsen, een sleutelhanger en een shopper in oplages van vijftig. Een deel van de opbrengst gaat terug naar de podcast en de community.
            </p>
            <div className="svs-acts">
              <a className="svs-btn" href="#collectie">
                Bekijk de collectie
              </a>
              <Link className="svs-btn svs-btn--quiet" href="/podcast">
                Naar de podcast
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="svs-sec-s" aria-label="Onze beloftes">
        <div className="svs-wrap svs-promise">
          {SHOP_PROMISES.map((item) => (
            <div key={item.title}>
              <b>{item.title}</b>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="svs-sec" id="collectie" aria-labelledby="collectie-heading">
        <div className="svs-wrap">
          <div className="svs-sechead">
            <div>
              <p className="svs-label svs-eyebrow">De collectie</p>
              <h2 className="svs-t-l" id="collectie-heading">
                Kleine dingen voor grote stilte
              </h2>
            </div>
            <p className="svs-lede svs-body-l">
              Vijf items, gekozen om vast te houden in plaats van op te maken. Keramiek, katoen en email — gemaakt in Nederland.
            </p>
          </div>

          <ShopCollectionGrid products={products} />
        </div>
      </section>

      <section className="svs-sec svs-on-sand" aria-label="Merkteken Stuk Verdriet">
        <div className="svs-wrap svs-stil">
          <p className="svs-script">Delen helpt. Luisteren ook.</p>
          <Image
            src="/stuk-voor-stuk/logo.webp"
            alt="Het merkteken van Stuk Verdriet: een gebroken hart boven een vintage microfoon met een vingerafdruk in het rooster."
            width={96}
            height={96}
          />
          <p className="svs-label">Onderdeel van Stuk Verdriet</p>
        </div>
      </section>

      <section className="svs-sec" id="cadeau" aria-labelledby="cadeau-heading">
        <div className="svs-wrap svs-gift">
          <figure className="svs-shot">
            <Image
              src="/stuk-voor-stuk/geschenkdoos.webp"
              alt="Donkergroene geschenkdoos met gouden merkteken, geopend met drie keramieken kaarsen en een messing kaarsenschaar."
              width={1000}
              height={1000}
              sizes="(max-width: 859px) 100vw, 42vw"
            />
          </figure>
          <div>
            <p className="svs-label svs-eyebrow">Een cadeau dat blijft</p>
            <h2 className="svs-t-l" id="cadeau-heading">
              Wat geef je iemand die een kind verloor?
            </h2>
            <p className="svs-lede svs-body-l" style={{ marginTop: "16px" }}>
              Niet iets om het goed te maken — dat kan niet. Wel iets dat zegt: ik denk aan je, ook volgende maand nog.
            </p>
            <ul>
              {SHOP_GIFT_POINTS.map((point) => (
                <li key={point}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path
                      d="M2 8.5l4 4 8-9"
                      stroke="currentColor"
                      strokeWidth="2"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div style={{ display: "flex", gap: "12px", marginTop: "32px", flexWrap: "wrap" }}>
              <a className="svs-btn" href="#collectie">
                Kies een geschenk
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="svs-sec svs-on-soft" id="oplage" aria-labelledby="oplage-heading">
        <div className="svs-wrap">
          <p className="svs-label svs-eyebrow">Over de oplage</p>
          <h2 className="svs-t-l" id="oplage-heading" style={{ maxWidth: "20ch", marginBottom: "32px" }}>
            Gemaakt voor de dagen waarop woorden tekortschieten
          </h2>
          <div className="svs-vals">
            {SHOP_VALUES.map((val) => (
              <div className="svs-val" key={val.title}>
                <h3>{val.title}</h3>
                <p>{val.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="svs-sec" aria-labelledby="themas-heading">
        <div className="svs-wrap svs-themes-wrap">
          <p className="svs-label svs-eyebrow">Uit de podcast</p>
          <h2 className="svs-t-m" id="themas-heading">
            Twaalf thema&apos;s die in de afleveringen terugkomen
          </h2>
          <div className="svs-themes">
            {SHOP_PODCAST_THEMES.map((theme) => (
              <Link key={theme} href="/themas">
                {theme}
              </Link>
            ))}
          </div>
          <p className="svs-lede">
            De producten dragen drie van die thema&apos;s als geurnaam: Herinnering, Gemis en Licht.
          </p>
          <div>
            <Link className="svs-btn svs-btn--quiet" href="/podcast">
              Luister de afleveringen
            </Link>
          </div>
        </div>
      </section>

      <section className="svs-sec svs-faq-sec" id="vragen" aria-labelledby="vragen-heading">
        <div className="svs-wrap">
          <p className="svs-label svs-eyebrow">Veelgestelde vragen</p>
          <h2 className="svs-t-l" id="vragen-heading" style={{ marginBottom: "32px" }}>
            Goed om te weten
          </h2>
          <div className="svs-faq">
            {SHOP_FAQS.map((faq, index) => (
              <details key={faq.question} open={index === 0}>
                <summary>{faq.question}</summary>
                <p className="svs-ans">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="svs-sec svs-on-dark svs-signup" aria-labelledby="signup-heading">
        <div className="svs-wrap svs-signup-wrap">
          <p className="svs-label svs-eyebrow">Mis het niet</p>
          <h2 className="svs-t-l" id="signup-heading">
            Bericht als een nieuwe oplage klaarstaat
          </h2>
          <p className="svs-lede svs-body-l" style={{ marginTop: "16px" }}>
            Een paar keer per jaar, als er iets nieuws is. Verder laten we je met rust.
          </p>
          <WaitlistForm />
        </div>
      </section>
    </>
  );
}
