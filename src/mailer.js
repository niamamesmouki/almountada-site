'use strict';
// Notification e-mail à chaque pré-inscription (facultatif : actif seulement si SMTP_HOST est renseigné dans .env).
const nodemailer = require('nodemailer');

let transport = null;
if (process.env.SMTP_HOST) {
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

async function notifyRegistration(r) {
  const to = String((r.settings.notify_emails && r.settings.notify_emails.fr) || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!transport || !to.length) return;
  const lines = [
    `Nouvelle demande de pré-inscription n° ${r.id}`, '',
    `Parent : ${r.full_name}`, `E-mail : ${r.email}`, `Téléphone : ${r.phone}`,
    `Âge de l’enfant : ${r.child_age} ans`, `Niveau souhaité : ${r.levelLabel}`,
    r.message ? `Message : ${r.message}` : '', '',
    'Toutes les demandes sont consultables dans le back-office, rubrique « Pré-inscriptions ».',
  ];
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: to.join(','),
    replyTo: r.email,
    subject: `Pré-inscription : ${r.full_name} (${r.levelLabel})`,
    text: lines.filter((l) => l !== null).join('\n'),
  });
}

module.exports = { notifyRegistration };
