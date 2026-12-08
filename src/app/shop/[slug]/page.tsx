import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getPublishedShopProductBySlug,
  getPublishedShopProducts,
  getRelatedShopProducts,
  SHOP_BRAND
} from "@/lib/shop";
import { formatEuroCents } from "@/lib/shop-pricing";
import { canonicalSiteUrl } from "@/lib/site";
import { ProductDetailActions } from "@/features/shop/ProductDetailActions";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const products = await getPublishedShopProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedShopProductBySlug(slug);
  if (!product) {
    return { title: "Product niet gevonden" };
  }

  return {
    title: `${product.title} — ${SHOP_BRAND.name}`,
    description: product.short_description ?? product.description ?? undefined,
    alternates: {
      canonical: `/shop/${product.slug}`
    },
    openGraph: {
      title: `${product.title} — ${SHOP_BRAND.name}`,
      description: product.short_description ?? product.description ?? undefined,
      url: `${canonicalSiteUrl}/shop/${product.slug}`,
      images: product.image_url ? [product.image_url] : undefined,
      locale: "nl_NL",
      type: "website"
    }
  };
}

export default async function ShopProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getPublishedShopProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedShopProducts(product.slug, 3);
  const soldOut = product.inventory_count === 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Stuk Verdriet", item: canonicalSiteUrl },
          { "@type": "ListItem", position: 2, name: SHOP_BRAND.name, item: `${canonicalSiteUrl}/shop` },
          { "@type": "ListItem", position: 3, name: product.title, item: `${canonicalSiteUrl}/shop/${product.slug}` }
        ]
      },
      {
        "@type": "Product",
        name: product.title,
        description: product.description ?? product.short_description ?? undefined,
        image: product.image_url ? [`${canonicalSiteUrl}${product.image_url}`] : undefined,
        sku: product.slug,
        brand: {
          "@type": "Brand",
          name: SHOP_BRAND.name
        },
        offers: {
          "@type": "Offer",
          url: `${canonicalSiteUrl}/shop/${product.slug}`,
          price: (product.price_cents / 100).toFixed(2),
          priceCurrency: (product.currency || "EUR").toUpperCase(),
          availability: soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: product.price_cents >= 4500 ? "0.00" : "4.95",
              currency: "EUR"
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "NL"
            }
          }
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="svs-sec">
        <div className="svs-wrap">
          <nav className="svs-breadcrumb" aria-label="Kruimelpad">
            <Link href="/shop">{SHOP_BRAND.name}</Link>
            <span aria-hidden="true">/</span>
            <Link href="/shop#collectie">Collectie</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.title}</span>
          </nav>

          <div className="svs-pdp-grid">
            <div className="svs-pdp-media">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.image_alt || product.title}
                  width={1000}
                  height={1000}
                  priority
                  sizes="(max-width: 859px) 100vw, 48vw"
                />
              ) : null}
            </div>

            <div>
              <p className="svs-label svs-eyebrow">
                {soldOut ? "Uitverkocht" : product.edition_label || "Oplage van 50"}
              </p>
              <h1 className="svs-t-l">{product.title}</h1>
              {product.subtitle ? (
                <p className="svs-lede svs-body-l" style={{ marginTop: "8px" }}>
                  {product.subtitle}
                </p>
              ) : null}

              <p
                style={{
                  color: "var(--accent)",
                  fontSize: "22px",
                  fontWeight: 600,
                  marginTop: "20px",
                  fontVariantNumeric: "tabular-nums"
                }}
              >
                {formatEuroCents(product.price_cents)}
              </p>

              {product.description ? (
                <p className="svs-body-l" style={{ color: "var(--ink-muted)", marginTop: "16px" }}>
                  {product.description}
                </p>
              ) : null}

              {product.specs && product.specs.length > 0 ? (
                <dl className="svs-specs">
                  {product.specs.map((spec) => (
                    <div key={spec.label} style={{ display: "contents" }}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              <ProductDetailActions product={product} />
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="svs-sec svs-on-sand" aria-labelledby="related-heading">
          <div className="svs-wrap">
            <p className="svs-label svs-eyebrow">Verder kijken</p>
            <h2 className="svs-t-m" id="related-heading" style={{ marginBottom: "28px" }}>
              Ook uit de collectie
            </h2>
            <div className="svs-grid">
              {related.map((item) => (
                <article className="svs-card" key={item.slug}>
                  <Link className="svs-shot" href={`/shop/${item.slug}`}>
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.image_alt || item.title}
                        width={1000}
                        height={1000}
                        sizes="(max-width: 559px) 100vw, (max-width: 1023px) 50vw, 33vw"
                      />
                    ) : null}
                  </Link>
                  <div className="svs-card-body">
                    <h3>
                      <Link href={`/shop/${item.slug}`}>{item.title}</Link>
                    </h3>
                    {item.subtitle ? <p className="svs-sub">{item.subtitle}</p> : null}
                    <div className="svs-row">
                      <span className="svs-price">{formatEuroCents(item.price_cents)}</span>
                      <Link className="svs-btn svs-btn--quiet" href={`/shop/${item.slug}`}>
                        Bekijken
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
