import { NextResponse } from "next/server";

const recipient = "info@stukverdriet.com";

type AmbassadorRequest = {
  organisation: string;
  contactName: string;
  email: string;
  website: string;
  message: string;
  websiteField: string;
};

function clean(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export async function POST(request: Request) {
  let payload: Partial<AmbassadorRequest>;

  try {
    payload = await request.json() as Partial<AmbassadorRequest>;
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  if (clean(payload.websiteField, 300)) {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const organisation = clean(payload.organisation, 120);
  const contactName = clean(payload.contactName, 100);
  const email = clean(payload.email, 254);
  const website = clean(payload.website, 300);
  const message = clean(payload.message, 1200);

  if (!organisation || !contactName || !email) {
    return NextResponse.json({ error: "Vul alle verplichte velden in." }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Voer een geldig e-mailadres in." }, { status: 400 });
  }

  if (website && !/^https?:\/\/[^\s]+$/i.test(website)) {
    return NextResponse.json({ error: "Voer een geldige website-URL in." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "De aanvraagservice is nog niet geconfigureerd. Neem contact op via info@stukverdriet.com." },
      { status: 503 }
    );
  }

  const subject = `Ambassadeur worden - ${organisation}`;
  const text = [
    "Hallo Stuk Verdriet,",
    "",
    "Wij hebben interesse om ambassadeur te worden.",
    "",
    `Organisatie: ${organisation}`,
    `Contactpersoon: ${contactName}`,
    `E-mailadres: ${email}`,
    `Website: ${website || "Niet ingevuld"}`,
    "",
    "Toelichting:",
    message || "Geen aanvullende toelichting.",
    "",
    "Met vriendelijke groet,",
    contactName
  ].join("\n");

  const safeOrganisation = escapeHtml(organisation);
  const safeContactName = escapeHtml(contactName);
  const safeEmail = escapeHtml(email);
  const safeWebsite = escapeHtml(website || "Niet ingevuld");
  const safeMessage = escapeHtml(message || "Geen aanvullende toelichting.");
  const html = `
    <h2>Ambassadeur worden - ${safeOrganisation}</h2>
    <p>Wij hebben interesse om ambassadeur te worden.</p>
    <p><strong>Organisatie:</strong> ${safeOrganisation}<br>
    <strong>Contactpersoon:</strong> ${safeContactName}<br>
    <strong>E-mailadres:</strong> ${safeEmail}<br>
    <strong>Website:</strong> ${safeWebsite}</p>
    <p><strong>Toelichting:</strong><br>${safeMessage.replaceAll("\n", "<br>")}</p>
  `;

  let mailResponse: Response;
  try {
    mailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        from: process.env.AMBASSADOR_MAIL_FROM || "Stuk Verdriet <info@stukverdriet.com>",
        to: [recipient],
        reply_to: email,
        subject,
        text,
        html
      })
    });
  } catch {
    return NextResponse.json(
      { error: "De aanvraag kon niet worden verzonden. Probeer het later opnieuw." },
      { status: 502 }
    );
  }

  if (!mailResponse.ok) {
    return NextResponse.json(
      { error: "De aanvraag kon niet worden verzonden. Probeer het later opnieuw." },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
