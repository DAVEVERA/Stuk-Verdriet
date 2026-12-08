-- Stuk voor Stuk webshop schema extensions, waitlist table, and curated catalog seed

alter table public.shop_products
  add column if not exists subtitle text,
  add column if not exists edition_label text,
  add column if not exists category text,
  add column if not exists specs jsonb not null default '[]'::jsonb,
  add column if not exists image_alt text;

alter table public.shop_orders
  add column if not exists customer_name text,
  add column if not exists subtotal_cents integer not null default 0,
  add column if not exists shipping_cents integer not null default 0,
  add column if not exists is_gift boolean not null default false,
  add column if not exists gift_message text,
  add column if not exists shipping_address jsonb,
  add column if not exists idempotency_key text;

create unique index if not exists shop_orders_idempotency_key_uidx
  on public.shop_orders(idempotency_key)
  where idempotency_key is not null;

create table if not exists public.shop_waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text not null,
  source text not null default 'stuk-voor-stuk',
  created_at timestamptz not null default now(),
  constraint shop_waitlist_email_format check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$')
);

create unique index if not exists shop_waitlist_signups_email_lower_uidx
  on public.shop_waitlist_signups(lower(email));

alter table public.shop_waitlist_signups enable row level security;

grant insert on public.shop_waitlist_signups to anon, authenticated;

drop policy if exists "public can join shop waitlist" on public.shop_waitlist_signups;
create policy "public can join shop waitlist"
on public.shop_waitlist_signups for insert
to anon, authenticated
with check (char_length(trim(email)) between 5 and 254);

insert into public.shop_settings (id, eyebrow, title, intro, service_points, checkout_note, updated_at)
values (
  'main',
  'De winkel van Stuk Verdriet',
  'Stukje bij beetje van betekenis.',
  'Kaarsen, een sleutelhanger en een shopper in oplages van vijftig. Een deel van de opbrengst gaat terug naar de podcast en de community.',
  '["Oplage van vijftig", "Handgeschreven kaartje", "Onbedrukte doos"]'::jsonb,
  'Verzending binnen Nederland € 4,95 — gratis vanaf € 45. Binnen twee tot vier werkdagen verstuurd.',
  now()
)
on conflict (id) do update
set eyebrow = excluded.eyebrow,
    title = excluded.title,
    intro = excluded.intro,
    service_points = excluded.service_points,
    checkout_note = excluded.checkout_note,
    updated_at = now();

insert into public.shop_products (
  title,
  slug,
  subtitle,
  edition_label,
  category,
  description,
  short_description,
  image_url,
  image_alt,
  specs,
  price_cents,
  currency,
  inventory_count,
  status,
  featured,
  sort_order
)
values
  (
    'Trio Herinnering',
    'trio-keramiek',
    'Drie keramieken geurkaarsen · ceder, vetiver, een vleug rook',
    'Oplage van 50 sets',
    'kaarsen',
    'Handgegoten sojawas in keramiek met matte glazuur, in dennengroen, saliegroen en zand. De potjes zijn na gebruik te spoelen en blijven staan als vaasje of penhouder. Elk potje draagt het merkteken in reliëf; de banderol is van gerecycled papier.',
    'Drie keramieken geurkaarsen van sojawas in donkergroen, saliegroen en zand. Brandduur circa 35 uur per kaars.',
    '/stuk-voor-stuk/kaarsen-keramiek.webp',
    'Drie keramieken geurkaarsen in donkergroen, saliegroen en zand met geëmbosseerd merkteken, naast een kraftpapieren doos.',
    '[{"label":"Inhoud","value":"3 × 180 g sojawas"},{"label":"Brandduur","value":"± 35 uur per kaars"},{"label":"Lont","value":"Katoen, zonder loodkern"},{"label":"Potje","value":"Keramiek, 8 cm hoog"},{"label":"Oplage","value":"50 sets"}]'::jsonb,
    3950,
    'eur',
    50,
    'published',
    true,
    1
  ),
  (
    'Trio Licht',
    'trio-glas',
    'Geurkaarsen in glas met eikenhouten schaal · bergamot, witte thee',
    'Oplage van 50 sets',
    'kaarsen',
    'Matglazen houders met een etiket in saliegroen, op een schaal van massief eiken. De geur is bewust zacht: hij vult de kamer niet, hij houdt je gezelschap. De schaal vangt was op en blijft bruikbaar als dienblaadje.',
    'Drie geurkaarsen in matglas op een eikenhouten schaal, in een geschenkdoos. Brandduur circa 28 uur per kaars.',
    '/stuk-voor-stuk/kaarsen-glas.webp',
    'Drie geurkaarsen in matglas op een eikenhouten schaal, met geschenkdoos en dennentakjes.',
    '[{"label":"Inhoud","value":"3 × 140 g sojawas"},{"label":"Brandduur","value":"± 28 uur per kaars"},{"label":"Schaal","value":"Eiken, 30 × 11 cm"},{"label":"Verpakking","value":"Geschenkdoos met lint"},{"label":"Oplage","value":"50 sets"}]'::jsonb,
    3450,
    'eur',
    50,
    'published',
    false,
    2
  ),
  (
    'Geschenkdoos Gemis',
    'geschenkdoos',
    'Drie kaarsen en een messing kaarsenschaar · vijgenblad, groene mandarijn',
    'Oplage van 50 dozen',
    'geschenk',
    'Een stevige doos met magneetsluiting en het merkteken in goudfolie, gevoerd met wolvilt. Binnenin drie keramieken kaarsen in donkergroen, crème en taupe, plus een messing kaarsenschaar. Onder het deksel zit een vak voor het handgeschreven kaartje.',
    'Luxe geschenkdoos met gouden folieopdruk, drie keramieken kaarsen en een messing kaarsenschaar. Rouwcadeau om rechtstreeks te laten bezorgen.',
    '/stuk-voor-stuk/geschenkdoos.webp',
    'Donkergroene geschenkdoos met gouden merkteken, geopend met drie keramieken kaarsen en een messing kaarsenschaar.',
    '[{"label":"Inhoud","value":"3 × 180 g sojawas"},{"label":"Extra","value":"Messing kaarsenschaar"},{"label":"Doos","value":"32 × 21 × 9 cm, magneetsluiting"},{"label":"Kaartje","value":"Handgeschreven, gratis"},{"label":"Oplage","value":"50 dozen"}]'::jsonb,
    5950,
    'eur',
    50,
    'published',
    true,
    3
  ),
  (
    'Sleutelhanger SNAAR',
    'sleutelhanger',
    'Zacht email op geborsteld metaal',
    'Oplage van 50 stuks',
    'aandenken',
    'Zacht-emaille sleutelhanger met het merkteken: de gebroken hart-microfoon met vingerafdruk. Saliegroen email in geborsteld metaal, met een gesoldeerde ring. Komt op een kaartje van gerecycled papier met „Je staat er niet alleen voor” op de achterkant.',
    'Emaille sleutelhanger met het logo van Stuk Verdriet in saliegroen op geborsteld metaal, op een kaartje van gerecycled papier.',
    '/stuk-voor-stuk/sleutelhanger.webp',
    'Emaille sleutelhanger met het merkteken van Stuk Verdriet in saliegroen op geborsteld metaal, op een kaartje van gerecycled papier.',
    '[{"label":"Formaat","value":"38 × 52 mm"},{"label":"Materiaal","value":"Zacht email, vernikkeld messing"},{"label":"Ring","value":"25 mm, gesoldeerd"},{"label":"Kaartje","value":"Gerecycled papier"},{"label":"Oplage","value":"50 stuks"}]'::jsonb,
    950,
    'eur',
    50,
    'published',
    false,
    4
  ),
  (
    'Canvas shopper',
    'shopper',
    'Katoenen tas met merkteken in dennengroen',
    'Oplage van 50 stuks',
    'aandenken',
    'Zware katoenen canvas in natuurkleur, met het merkteken in dennengroen zeefdruk. Verstevigde hengsels van 65 cm, een binnenvak voor sleutels en telefoon, en een platte bodem zodat de tas rechtop blijft staan. Wasbaar op 30 graden.',
    'Stevige katoenen shopper met het logo in dennengroen, met lange hengsels en een binnenvak.',
    '/stuk-voor-stuk/shopper.webp',
    'Natuurkleurige canvas shopper met het merkteken van Stuk Verdriet in dennengroen, met lange hengsels.',
    '[{"label":"Formaat","value":"38 × 42 cm, bodem 12 cm"},{"label":"Materiaal","value":"Canvas 340 g/m², katoen"},{"label":"Hengsels","value":"65 cm, verstevigd"},{"label":"Druk","value":"Zeefdruk, dennengroen"},{"label":"Oplage","value":"50 stuks"}]'::jsonb,
    1950,
    'eur',
    50,
    'published',
    false,
    5
  )
on conflict (slug) do update
set title = excluded.title,
    subtitle = excluded.subtitle,
    edition_label = excluded.edition_label,
    category = excluded.category,
    description = excluded.description,
    short_description = excluded.short_description,
    image_url = excluded.image_url,
    image_alt = excluded.image_alt,
    specs = excluded.specs,
    price_cents = excluded.price_cents,
    currency = excluded.currency,
    inventory_count = excluded.inventory_count,
    status = excluded.status,
    featured = excluded.featured,
    sort_order = excluded.sort_order,
    updated_at = now();
