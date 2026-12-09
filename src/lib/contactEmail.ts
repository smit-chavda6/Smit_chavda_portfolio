// "New message" email for the contact form, styled like the portfolio (ink background,
// lavender accent, HUD labels). Email-safe: tables, inline styles, system fonts.
//
// Placeholders use Resend's template syntax, so the exact same HTML can be uploaded as a
// Resend template (email-templates/contact-message.html) or filled in here:
//   {{{SENDER_NAME}}}  {{{SENDER_EMAIL}}}  {{{MESSAGE}}}  {{{SENT_AT}}}

export const CONTACT_TEMPLATE_VARIABLES = ["SENDER_NAME", "SENDER_EMAIL", "MESSAGE", "SENT_AT"] as const;
export type ContactVars = Record<(typeof CONTACT_TEMPLATE_VARIABLES)[number], string>;

const ACCENT = "#9a86ff";
const MONO = "'SFMono-Regular', Menlo, Consolas, 'Courier New', monospace";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

// 3×3 dot matrix, like the navbar logo (corners and centre lit)
const matrix = [0, 1, 2]
  .map(
    (r) =>
      `<tr>${[0, 1, 2]
        .map((c) => {
          const lit = (r + c) % 2 === 0;
          return `<td style="width:6px;height:6px;padding:0;background:${lit ? ACCENT : "#2a2833"};font-size:0;line-height:0;">&nbsp;</td><td style="width:3px;font-size:0;line-height:0;">&nbsp;</td>`;
        })
        .join("")}</tr><tr><td colspan="6" style="height:3px;font-size:0;line-height:0;">&nbsp;</td></tr>`
  )
  .join("");

export const CONTACT_EMAIL_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>New portfolio message from {{{SENDER_NAME}}}</title>
</head>
<body style="margin:0;padding:0;background:#050507;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">New message from {{{SENDER_NAME}}} via your portfolio</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#050507;">
<tr><td align="center" style="padding:32px 16px;">

  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#0b0b0f;border:1px solid #26242e;">

    <!-- header -->
    <tr><td style="padding:22px 28px;border-bottom:1px solid #1d1c24;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
        <td width="36" valign="middle" style="padding-right:14px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #2a2833;padding:5px;">${matrix}</table>
        </td>
        <td valign="middle" style="font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#e9e4dc;">
          <span style="color:${ACCENT};">[MSG]</span> SMIT.CHAVDA<br>
          <span style="color:#7c7a76;">Portfolio · Direct line</span>
        </td>
      </tr></table>
    </td></tr>

    <!-- title -->
    <tr><td style="padding:30px 28px 8px;">
      <p style="margin:0 0 10px;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${ACCENT};">&mdash;&nbsp; New message</p>
      <h1 style="margin:0;font-family:${SANS};font-size:28px;line-height:1.15;font-weight:800;letter-spacing:-0.5px;text-transform:uppercase;color:#e9e4dc;">
        Message from {{{SENDER_NAME}}}<span style="color:${ACCENT};">.</span>
      </h1>
    </td></tr>

    <!-- sender details -->
    <tr><td style="padding:20px 28px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #1d1c24;">
        <tr>
          <td width="90" style="padding:12px 0;border-bottom:1px solid #1d1c24;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7c7a76;"><span style="color:${ACCENT};">01</span> Name</td>
          <td style="padding:12px 0;border-bottom:1px solid #1d1c24;font-family:${SANS};font-size:15px;color:#e9e4dc;">{{{SENDER_NAME}}}</td>
        </tr>
        <tr>
          <td width="90" style="padding:12px 0;border-bottom:1px solid #1d1c24;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7c7a76;"><span style="color:${ACCENT};">02</span> Email</td>
          <td style="padding:12px 0;border-bottom:1px solid #1d1c24;font-family:${SANS};font-size:15px;"><a href="mailto:{{{SENDER_EMAIL}}}" style="color:${ACCENT};text-decoration:underline;">{{{SENDER_EMAIL}}}</a></td>
        </tr>
        <tr>
          <td width="90" style="padding:12px 0;border-bottom:1px solid #1d1c24;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7c7a76;"><span style="color:${ACCENT};">03</span> Sent</td>
          <td style="padding:12px 0;border-bottom:1px solid #1d1c24;font-family:${SANS};font-size:15px;color:#e9e4dc;">{{{SENT_AT}}}</td>
        </tr>
      </table>
    </td></tr>

    <!-- message -->
    <tr><td style="padding:26px 28px 0;">
      <p style="margin:0 0 10px;font-family:${MONO};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#7c7a76;"><span style="color:${ACCENT};">04</span> Message</p>
      <div style="border-left:2px solid ${ACCENT};background:#111017;padding:16px 18px;font-family:${SANS};font-size:15px;line-height:1.65;color:#e9e4dc;">{{{MESSAGE}}}</div>
    </td></tr>

    <!-- reply button -->
    <tr><td style="padding:28px 28px 32px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="background:${ACCENT};">
          <a href="mailto:{{{SENDER_EMAIL}}}?subject=Re%3A%20Your%20message%20on%20my%20portfolio" style="display:inline-block;padding:13px 22px;font-family:${MONO};font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:700;color:#050507;text-decoration:none;">Reply to {{{SENDER_NAME}}} &nbsp;&#8599;</a>
        </td>
      </tr></table>
      <p style="margin:14px 0 0;font-family:${SANS};font-size:13px;color:#7c7a76;">Or just hit reply — it goes straight to {{{SENDER_EMAIL}}}.</p>
    </td></tr>

    <!-- footer -->
    <tr><td style="padding:16px 28px;border-top:1px solid #1d1c24;font-family:${MONO};font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#5e5c64;">
      Sent from the contact form on your portfolio
    </td></tr>

  </table>
</td></tr>
</table>
</body>
</html>`;

// Values go into triple-brace (unescaped) slots, so escape anything a visitor typed
export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function contactVariables(name: string, email: string, message: string): ContactVars {
  return {
    SENDER_NAME: escapeHtml(name),
    SENDER_EMAIL: escapeHtml(email),
    MESSAGE: escapeHtml(message).replace(/\r?\n/g, "<br>"),
    SENT_AT: new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date()) + " IST",
  };
}

// Fill the template locally (used when no Resend template ID is configured)
export function renderContactEmail(vars: ContactVars) {
  return CONTACT_EMAIL_HTML.replace(/\{\{\{(\w+)\}\}\}/g, (_, key: keyof ContactVars) => vars[key] ?? "");
}
