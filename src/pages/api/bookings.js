import { createHash, randomBytes, randomUUID } from "node:crypto";
import { env } from "cloudflare:workers";
import { products } from "../../lib/marketplace.js";

export const prerender = false;

const catalogue = new Map(products.map((product) => [product.slug, product]));
const COOKIE_NAME = "__Host-freddstore-booking";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function validate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid booking details." };
  }

  if (typeof body.website === "string" && body.website.trim()) {
    return { error: "We could not accept this request." };
  }

  const slug = typeof body.product === "string" ? body.product.trim() : "";
  const product = catalogue.get(slug);
  if (!product) return { error: "Please choose an available FreddStore product." };

  const quantity = Number(body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return { error: "Quantity must be between 1 and 20." };
  }

  const limits = { name: 100, email: 254, phone: 30, message: 500 };
  const customer = {};
  for (const [field, maximum] of Object.entries(limits)) {
    const value = body[field] ?? "";
    if (typeof value !== "string" || value.trim().length > maximum) {
      return { error: `Please check the ${field} field.` };
    }
    customer[field] = value.trim();
  }

  customer.email = customer.email.toLowerCase();
  if (customer.name.length < 2) return { error: "Please enter your name." };
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(customer.email)) {
    return { error: "Please enter a valid email address." };
  }
  if (!/^\+?[0-9\s()-]{7,30}$/.test(customer.phone) ||
      customer.phone.replace(/\D/g, "").length < 7) {
    return { error: "Please enter a valid phone number." };
  }

  return { product, quantity, customer };
}

export async function POST({ request }) {
  try {
    const origin = request.headers.get("origin");
    if (!origin || origin !== new URL(request.url).origin) {
      return json({ error: "Request could not be verified. Refresh the page and try again." }, 403);
    }

    const contentType = (request.headers.get("content-type") || "")
      .split(";")[0].trim().toLowerCase();
    if (contentType !== "application/json") {
      return json({ error: "JSON requests are required." }, 415);
    }

    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > 8000) {
      return json({ error: "Your request is too large." }, 413);
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid request data." }, 400);
    }

    const validated = validate(body);
    if (validated.error) return json({ error: validated.error }, 400);

    const database = env.freddstore_orders;
    if (!database) return json({ error: "The booking service is temporarily unavailable." }, 503);

    const reference = randomUUID().toUpperCase();
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const { product, quantity, customer } = validated;

    await database.prepare(`
      INSERT INTO booking_requests (
        id, access_token_hash, product_slug, product_name, quantity,
        customer_name, customer_email, customer_phone, customer_message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      reference, tokenHash, product.slug, product.name, quantity,
      customer.name, customer.email, customer.phone, customer.message
    ).run();

    return json({ success: true, reference }, 201, {
      "Set-Cookie": `${COOKIE_NAME}=${reference}.${token}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=2592000`,
    });
  } catch (error) {
    console.error("Booking request error:", error);
    return json({ error: "We could not save your request. Please try again." }, 500);
  }
}
