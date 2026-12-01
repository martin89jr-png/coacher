// Skickar bekräftelser, påminnelser (2 h innan) och avbokningsmail för bokningssystemet.
// Körs av GitHub Actions (.github/workflows/bokning-mail.yml) var 10:e minut.
// Hemligheter (GitHub → Settings → Secrets and variables → Actions):
//   FIREBASE_SERVICE_ACCOUNT  hela JSON-filen från Firebase → Projektinställningar → Tjänstkonton
//   GMAIL_USER                t.ex. angbysk.bokning@gmail.com
//   GMAIL_APP_PASSWORD        16 tecken, skapas under Google-konto → Säkerhet → Applösenord
import admin from "firebase-admin";
import nodemailer from "nodemailer";

const SITE = process.env.SITE_URL || "https://martin89jr-png.github.io/coacher/";
const PREFIXES = (process.env.BOOK_PREFIXES || "test_,").split(",");   // "test_" = testversionen, "" = riktiga
const DRY = process.env.DRY_RUN === "1";

if (!process.env.FIREBASE_SERVICE_ACCOUNT || !process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
  const miss = ["FIREBASE_SERVICE_ACCOUNT", "GMAIL_USER", "GMAIL_APP_PASSWORD"].filter(k => !process.env[k]);
  console.log("Mailutskick är inte inställt än. Saknade hemligheter i GitHub (Settings → Secrets and variables → Actions → fliken Secrets): " + miss.join(", "));
  process.exit(0);
}
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
const mail = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
const FROM = `"Ängby SK Bordtennis" <${process.env.GMAIL_USER}>`;

const MON = ["januari","februari","mars","april","maj","juni","juli","augusti","september","oktober","november","december"];
const DAYS = ["söndag","måndag","tisdag","onsdag","torsdag","fredag","lördag"];
const when = b => { const d = new Date(b.slotDate + "T12:00"); return `${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} kl ${b.start}–${b.end}`; };
const kr = n => (Number(n) || 0).toLocaleString("sv-SE") + " kr";
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function html(title, lines, button) {
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#0d1b33">
  <div style="background:#1747a6;color:#fff;padding:18px 20px;border-radius:12px 12px 0 0"><div style="opacity:.85;font-size:13px">Ängby SK Bordtennis</div><div style="font-size:22px;font-weight:bold">${esc(title)}</div></div>
  <div style="border:1px solid #dde4ef;border-top:0;border-radius:0 0 12px 12px;padding:18px 20px;line-height:1.5">${lines.map(l => `<p style="margin:0 0 10px">${l}</p>`).join("")}
  ${button ? `<p style="margin:16px 0 0"><a href="${button[1]}" style="background:#1747a6;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold">${esc(button[0])}</a></p>` : ""}</div></div>`;
}
async function send(to, subject, title, lines, button) {
  const plain = l => l.replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const text = lines.map(plain).join("\n\n") + (button ? `\n\n${button[0]}: ${button[1]}` : "");
  if (DRY) { console.log("[DRY]", to, subject); return true; }
  try { await mail.sendMail({ from: FROM, to, subject, text, html: html(title, lines, button) }); console.log("Skickat:", subject, "→", to); return true; }
  catch (e) { console.error("Kunde inte skicka till", to, "-", e.message); return false; }
}
const CAT = { youth: "Barn & Ungdom (t.o.m. 20 år)", adult: "Vuxen/Senior" };
const detail = b => `<b>${esc(when(b))}</b><br>Tränare: ${esc(b.coachName)}<br>Hall: ${esc(b.hall)}<br>${esc(CAT[b.category] || "Pris")}: ${esc(kr(b.price))}`;
const INV = "Betalning sker via faktura som skickas till den här e-postadressen.";

let sent = 0;
for (const P of PREFIXES) {
  const col = db.collection(P + "bookings");
  const page = P ? "beta/boka.html" : "boka.html";
  const link = id => `${SITE}${page}?b=${id}`;
  const coachMail = {};
  for (const c of (await db.collection("coaches").get()).docs) coachMail[c.id] = c.data().email || "";
  const tag = P ? "[TEST] " : "";
  const now = Date.now();

  // 1) Bekräftelser
  for (const d of (await col.where("confirmSent", "==", false).get()).docs) {
    const b = d.data(); if (b.status !== "booked") { await d.ref.update({ confirmSent: true }); continue; }
    await send(b.email, `${tag}Bokningsbekräftelse: ${when(b)}`, "Din tid är bokad", [`Hej ${esc(b.name.split(" ")[0])}!`, "Tack för din bokning av individuell träning.", detail(b), INV, "Du får en påminnelse två timmar innan. Behöver du avboka gör du det via knappen nedan."], ["Visa eller avboka bokningen", link(d.id)]);
    if (coachMail[b.coach]) await send(coachMail[b.coach], `${tag}Ny bokning: ${b.name}, ${when(b)}`, "Ny bokning", [`<b>${esc(b.name)}</b> har bokat en tid hos dig.`, `<b>Bokad av</b><br>Namn: ${esc(b.name)}<br>Födelseår: ${esc(String(b.birth || "").slice(0, 4))}<br>Mail: ${esc(b.email)}<br>Telefon: ${esc(b.phone)}`, detail(b)]);
    await d.ref.update({ confirmSent: true }); sent++;
  }
  // 2) Påminnelser 2 timmar innan
  for (const d of (await col.where("reminderSent", "==", false).get()).docs) {
    const b = d.data(), t = b.startAt?.toMillis?.() ?? 0;
    if (b.status !== "booked" || t < now) { if (t < now) await d.ref.update({ reminderSent: true }); continue; }
    if (t - now > 2 * 3600e3) continue;
    // bokad mindre än ~2,5 h innan: bekräftelsen räcker, ingen separat påminnelse
    if (t - (Date.parse(b.created) || 0) < 2.5 * 3600e3) { await d.ref.update({ reminderSent: true }); continue; }
    await send(b.email, `${tag}Påminnelse: träning ${b.start} idag`, "Påminnelse om din träning", [`Hej ${esc(b.name.split(" ")[0])}!`, "Välkommen till din träning om ungefär två timmar.", detail(b)], ["Visa bokningen", link(d.id)]);
    await d.ref.update({ reminderSent: true }); sent++;
  }
  // 3) Avbokningar
  for (const d of (await col.where("cancelSent", "==", false).get()).docs) {
    const b = d.data(); if (b.status === "booked") continue;
    if (b.status === "cancelled_coach") {
      await send(b.email, `${tag}Din tid är avbokad: ${when(b)}`, "Tyvärr har tränaren avbokat", [`Hej ${esc(b.name.split(" ")[0])}!`, "Din bokade tid har tyvärr avbokats av tränaren.", detail(b), `<b>Anledning:</b> ${esc(b.cancelReason)}`, "Välkommen att boka en ny tid."], ["Se lediga tider", SITE + page]);
    } else {
      const late = (b.startAt?.toMillis?.() ?? 0) - (Date.parse(b.cancelledAt) || Date.now()) < 2 * 3600e3;
      await send(b.email, `${tag}Avbokning bekräftad: ${when(b)}`, "Din avbokning är klar", [`Hej ${esc(b.name.split(" ")[0])}!`, "Vi har tagit emot din avbokning.", detail(b), `<b>Din anledning:</b> ${esc(b.cancelReason)}`], ["Boka en ny tid", SITE + page]);
      if (coachMail[b.coach]) await send(coachMail[b.coach], `${tag}Avbokning: ${b.name}, ${when(b)}`, "En kund har avbokat", [`<b>${esc(b.name)}</b> har avbokat sin tid.`, `<b>Anledning:</b> ${esc(b.cancelReason)}`, `<b>Avbokad av</b><br>Namn: ${esc(b.name)}<br>Mail: ${esc(b.email)}<br>Telefon: ${esc(b.phone)}`, detail(b), late ? "Avbokningen kom mindre än 2 timmar innan, så tiden har stängts och går inte att boka igen. Du kan öppna den i appen om du vill." : "Tiden är öppen för bokning igen."]);
    }
    await d.ref.update({ cancelSent: true }); sent++;
  }
}
console.log(`Klart. ${sent} utskick.`);
process.exit(0);
