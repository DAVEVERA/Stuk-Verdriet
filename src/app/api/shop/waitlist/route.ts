import { NextResponse } from "next/server";
import { createSupabaseAdminClient, createSupabasePublicClient } from "@/lib/supabase";
import { isValidEmail } from "@/lib/shop-pricing";

type WaitlistBody = {
  name?: string;
  email?: string;
};

export async function POST(request: Request) {
  let body: WaitlistBody;
  try {
    body = (await request.json()) as WaitlistBody;
  } catch {
    return NextResponse.json({ error: "Ongeldig verzoek." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const email = String(body.email ?? "").trim().toLowerCase().slice(0, 254);

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Vul een e-mailadres in waarop we je mogen bereiken, bijvoorbeeld naam@voorbeeld.nl." },
      { status: 400 }
    );
  }

  const client = createSupabaseAdminClient() ?? createSupabasePublicClient();
  if (client) {
    const { error } = await client
      .from("shop_waitlist_signups")
      .insert({ name: name || null, email, source: "stuk-voor-stuk" });

    // Ignore duplicate email (23505) so we never leak whether an address was already subscribed
    if (error && error.code !== "23505") {
      // Fallback to episode_signups if shop_waitlist_signups migration is not yet applied
      await client
        .from("episode_signups")
        .insert({ name: name || "Stuk voor Stuk bezoeker", email, source: "stuk-voor-stuk-oplage", status: "active" })
        .then(() => undefined, () => undefined);
    }
  }

  return NextResponse.json({
    ok: true,
    message: "Dank je. Je hoort van ons zodra er een nieuwe oplage klaarstaat."
  });
}
