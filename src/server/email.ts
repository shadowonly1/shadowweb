import "server-only";
import { Resend } from "resend";
import type { Lang } from "@/i18n/config";
import { siteUrl } from "@/lib/utils";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function emailEnabled() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

async function send(to: string, subject: string, html: string, replyTo?: string) {
  if (!emailEnabled()) {
    console.info(`[email] service non configuré — email « ${subject} » non envoyé à ${to}`);
    return false;
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({ from: process.env.EMAIL_FROM!, to, subject, html, replyTo });
    if (error) {
      console.error("[email] erreur Resend", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] envoi impossible", err);
    return false;
  }
}

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#06152C;font-family:Inter,Arial,sans-serif;color:#F5F7FA">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center">
  <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#092B4C;border-radius:16px;overflow:hidden">
    <tr><td style="padding:28px 32px;border-bottom:1px solid rgba(255,255,255,.08)">
      <div style="font-family:'Space Grotesk',Arial,sans-serif;font-size:20px;font-weight:700;letter-spacing:.02em">Shadow <span style="color:#E5C600">Design</span></div>
      <div style="font-size:11px;letter-spacing:.2em;color:#8FB3D1;margin-top:4px">WE DESIGN. WE BUILD. WE INNOVATE.</div>
    </td></tr>
    <tr><td style="padding:28px 32px">
      <h1 style="font-family:'Space Grotesk',Arial,sans-serif;font-size:22px;margin:0 0 16px">${escapeHtml(title)}</h1>
      ${body}
    </td></tr>
  </table></td></tr></table></body></html>`;
}

const row = (label: string, value?: string | null) =>
  value ? `<tr><td style="padding:6px 0;color:#8FB3D1;width:160px;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0">${escapeHtml(value)}</td></tr>` : "";

export async function sendLeadNotification(
  to: string,
  lead: { id: string; name: string; email: string; phone?: string | null; company?: string | null; service?: string | null; budget?: string | null; timeline?: string | null; message: string; attachments: number },
) {
  const html = layout(
    "Nouvelle demande de projet",
    `<table cellpadding="0" cellspacing="0" style="font-size:14px;width:100%">
      ${row("Nom", lead.name)}${row("Email", lead.email)}${row("Téléphone", lead.phone)}${row("Entreprise", lead.company)}
      ${row("Service", lead.service)}${row("Budget", lead.budget)}${row("Délai", lead.timeline)}
      ${row("Pièces jointes", lead.attachments ? String(lead.attachments) : null)}
    </table>
    <div style="margin-top:16px;padding:16px;background:rgba(255,255,255,.05);border-radius:12px;font-size:14px;line-height:1.6;white-space:pre-wrap">${escapeHtml(lead.message)}</div>
    <p style="margin-top:24px"><a href="${siteUrl(`/admin/leads/${lead.id}`)}" style="display:inline-block;background:#E5C600;color:#06152C;padding:12px 20px;border-radius:999px;font-weight:700;text-decoration:none">Ouvrir dans Shadow CMS</a></p>`,
  );
  return send(to, `Nouvelle demande — ${lead.name}`, html, lead.email);
}

export async function sendLeadConfirmation(to: string, name: string, lang: Lang, replyTo?: string) {
  const fr = lang === "fr";
  const title = fr ? "Votre demande est bien reçue" : "We've received your request";
  const body = fr
    ? `<p style="font-size:15px;line-height:1.7">Bonjour ${escapeHtml(name)},</p>
       <p style="font-size:15px;line-height:1.7">Merci d'avoir contacté Shadow Design. Nous étudions votre demande et revenons vers vous dans les meilleurs délais.</p>
       <p style="font-size:15px;line-height:1.7">À très vite,<br/>L'équipe Shadow Design</p>`
    : `<p style="font-size:15px;line-height:1.7">Hello ${escapeHtml(name)},</p>
       <p style="font-size:15px;line-height:1.7">Thank you for contacting Shadow Design. We are reviewing your request and will get back to you as soon as possible.</p>
       <p style="font-size:15px;line-height:1.7">Talk soon,<br/>The Shadow Design team</p>`;
  return send(to, fr ? "Shadow Design — demande reçue" : "Shadow Design — request received", layout(title, body), replyTo);
}
