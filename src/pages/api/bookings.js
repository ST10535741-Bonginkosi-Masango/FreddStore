import { createHash, randomBytes, randomUUID } from "node:crypto";
import { env } from "cloudflare:workers";
import { products } from "../../lib/marketplace.js";

export const prerender = false;

const catalogue = new Map(products.map((product) => [product.slug, product]));
const COOKIE_NAME = "__Host-freddstore-booking";
const UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

function validate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Invalid booking details." };
  if (typeof body.website === "string" && body.website.trim()) return { error: "We could not accept this request." };
  if (body.consent !== true) return { error: "Please confirm that FreddStore may use these details to respond to your request." };
  const product = catalogue.get(typeof body.product === "string" ? body.product.trim() : "");
  if (!product) return { error: "Please choose an available FreddStore product." };
  const quantity = Number(body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return { error: "Quantity must be between 1 and 20." };

  const limits = { name: 100, email: 254, phone: 30, message: 500 };
  const customer = {};
  for (const [field, maximum] of Object.entries(limits)) {
    const value = body[field] ?? "";
    if (typeof value !== "string" || value.trim().length > maximum) return { error: `Please check the ${field} field.` };
    customer[field] = value.trim();
  }
  customer.email = customer.email.toLowerCase();
  if (customer.name.length < 2) return { error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(customer.email)) return { error: "Please enter a valid email address." };
  if (!/^\+?[0-9\s()-]{7,30}$/.test(customer.phone) || customer.phone.replace(/\D/g, "").length < 7) return { error: "Please enter a valid phone number." };
  return { product, quantity, customer };
}

function sameSubmission(row, product, quantity, customer) {
  return row.product_slug === product.slug &&
    row.quantity === quantity &&
    row.customer_name === customer.name &&
    row.customer_email === customer.email &&
    row.customer_phone === customer.phone &&
    row.customer_message === customer.message;
}

async function issueAccess(database, row, tokenHash, token) {
  await database.prepare("UPDATE booking_requests SET access_token_hash = ? WHERE id = ?")
    .bind(tokenHash, row.id).run();
  return json({ success: true, reference: row.id }, 200, {
    "Set-Cookie": `${COOKIE_NAME}=${row.id}.${token}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000`,
  });
}

export async function POST({ request }) {
  if (env.BOOKING_REQUESTS_ENABLED !== "true") {
    return json({ error: "FreddStore is not accepting order requests yet. Please check back when the store officially launches." }, 503);
  }
  try {
    const origin = request.headers.get("origin");
    if (!origin || origin !== new URL(request.url).origin) return json({ error: "Request could not be verified. Refresh the page and try again." }, 403);
    const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (contentType !== "application/json") return json({ error: "JSON requests are required." }, 415);
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 8000) return json({ error: "Your request is too large." }, 413);

    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: "Invalid request data." }, 400); }
    const validated = validate(body);
    if (validated.error) return json({ error: validated.error }, 400);

    const submissionKey = request.headers.get("Idempotency-Key") || "";
    if (!UUID_PATTERN.test(submissionKey)) return json({ error: "Refresh the page and submit your request again." }, 400);

    const database = env.freddstore_orders;
    if (!database) return json({ error: "The booking service is temporarily unavailable." }, 503);
    const { product, quantity, customer } = validated;
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const existing = await database.prepare("SELECT id, product_slug, quantity, customer_name, customer_email, customer_phone, customer_message FROM booking_requests WHERE submission_key = ? LIMIT 1").bind(submissionKey).first();

    if (existing) {
      if (!sameSubmission(existing, product, quantity, customer)) return json({ error: "This submission key has already been used for different details. Refresh the product page before trying again." }, 409);
      return issueAccess(database, existing, tokenHash, token);
    }

    const reference = randomUUID().toUpperCase();
    try {
      await database.prepare(`
        INSERT INTO booking_requests (
          id, access_token_hash, submission_key, product_slug, product_name, quantity,
          customer_name, customer_email, customer_phone, customer_message, consent_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `).bind(reference, tokenHash, submissionKey, product.slug, product.name, quantity,
        customer.name, customer.email, customer.phone, customer.message).run();
    } catch (error) {
      // A concurrent retry may have inserted the unique submission key first.
      const raced = await database.prepare("SELECT id, product_slug, quantity, customer_name, customer_email, customer_phone, customer_message FROM booking_requests WHERE submission_key = ? LIMIT 1").bind(submissionKey).first();
      if (!raced) throw error;
      if (!sameSubmission(raced, product, quantity, customer)) return json({ error: "This submission key has already been used for different details. Refresh the product page before trying again." }, 409);
      return issueAccess(database, raced, tokenHash, token);
    }

    return json({ success: true, reference }, 201, {
      "Set-Cookie": `${COOKIE_NAME}=${reference}.${token}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000`,
    });
  } catch (error) {
    console.error("Booking request error:", error);
    return json({ error: "We could not save your request. Please try again." }, 500);
  }
}
