import { clientIp, rateLimited } from "@/lib/rateLimit";
import { contactVariables, renderContactEmail } from "@/lib/contactEmail";

// Contact form → email via Resend (https://resend.com).
// Needs RESEND_API_KEY and CONTACT_TO_EMAIL; CONTACT_FROM_EMAIL is optional
// (Resend's onboarding@resend.dev sender works for mail to your own account address).
// RESEND_TEMPLATE_ID (optional): a published Resend template made from
// email-templates/contact-message.html; without it the same design is rendered here.

const LIMITS = { name: 100, email: 200, message: 4000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    return Response.json({ error: "The contact form isn't set up yet — please email me directly." }, { status: 503 });
  }
  if (rateLimited(`contact:${clientIp(request)}`, 3, 30 * 60_000)) {
    return Response.json({ error: "Too many messages — please try again later." }, { status: 429 });
  }

  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real visitors never see or fill this field
  if (typeof data.website === "string" && data.website.trim()) return Response.json({ ok: true });

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";
  if (!name || name.length > LIMITS.name) return Response.json({ error: "Please enter your name." }, { status: 400 });
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) return Response.json({ error: "Please enter a valid email." }, { status: 400 });
  if (message.length < 10 || message.length > LIMITS.message) {
    return Response.json({ error: "Please write a message (10–4000 characters)." }, { status: 400 });
  }

  const variables = contactVariables(name, email, message);
  const templateId = process.env.RESEND_TEMPLATE_ID;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `Portfolio message from ${name}`,
      // A published Resend template if configured, otherwise the same design rendered here
      ...(templateId
        ? { template: { id: templateId, variables } }
        : { html: renderContactEmail(variables), text: `${message}\n\n— ${name} <${email}>` }),
    }),
  });

  if (!res.ok) {
    console.error("contact send failed", res.status, await res.text().catch(() => ""));
    return Response.json({ error: "Couldn't send right now — please email me directly." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
