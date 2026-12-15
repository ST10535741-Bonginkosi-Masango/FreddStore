import { createHash, timingSafeEqual } from "node:crypto";
import { env } from "cloudflare:workers";

export const prerender = false;

const COOKIE_NAME = "__Host-freddstore-booking";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function GET({ request, params }) {
  try {
    const reference = params.reference;
    if (typeof reference !== "string" ||
        !/^[0-9A-F]{8}-[0-9A-F]{4}-[1-8][0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/.test(reference)) {
      return json({ error: "Booking request not found." }, 404);
    }

    const cookie = request.headers.get("cookie") || "";
    const credential = cookie.split(";").map((part) => part.trim())
      .find((part) => part.startsWith(`${COOKIE_NAME}=`))
      ?.slice(COOKIE_NAME.length + 1);
    const [cookieReference, token] = (credential || "").split(".");
    if (cookieReference !== reference || !token || !/^[a-f0-9]{64}$/.test(token)) {
      return json({ error: "Booking request not found." }, 404);
    }

    const database = env.freddstore_orders;
    if (!database) return json({ error: "Booking service unavailable." }, 503);

    const tokenHash = createHash("sha256").update(token).digest("hex");
    const booking = await database.prepare(`
      SELECT id, product_name, quantity, status, created_at
      FROM booking_requests
      WHERE id = ? AND access_token_hash = ?
      LIMIT 1
    `).bind(reference, tokenHash).first();

    if (!booking) return json({ error: "Booking request not found." }, 404);

    return json({
      reference: booking.id,
      product: booking.product_name,
      quantity: booking.quantity,
      status: booking.status,
      createdAt: booking.created_at,
      message: "Your request has been received. This is not a completed purchase or payment. FreddStore will contact you after reviewing product availability and final pricing.",
    });
  } catch (error) {
    console.error("Booking lookup error:", error);
    return json({ error: "Could not retrieve your booking request." }, 500);
  }
}
