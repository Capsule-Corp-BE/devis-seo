import 'server-only';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import nodemailer, { type Transporter } from 'nodemailer';
import { readSmtpEnv } from './env';
import type { OutgoingMail } from './mail';

let transporter: Transporter | null = null;

/**
 * Envoie l'e-mail par SMTP. En développement sans SMTP configuré, l'e-mail est
 * écrit dans mail-outbox/ pour pouvoir tester le formulaire sans rien envoyer.
 */
export async function sendMail(mail: OutgoingMail): Promise<void> {
  const env = readSmtpEnv();
  if (!env) {
    const dir = path.join(process.cwd(), 'mail-outbox');
    await mkdir(dir, { recursive: true });
    const file = path.join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}.txt`);
    await writeFile(file, `Sujet : ${mail.subject}\nRépondre à : ${mail.replyTo}\n\n${mail.text}\n`);
    console.info(`[devis] SMTP non configuré : e-mail écrit dans ${path.relative(process.cwd(), file)}`);
    // Développement uniquement : le contenu complet s'affiche dans le terminal de `pnpm dev`.
    console.info(`\n──── e-mail de demande ────\nSujet : ${mail.subject}\nRépondre à : ${mail.replyTo}\n\n${mail.text}\n───────────────────────────\n`);
    return;
  }
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE === 'true',
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  await transporter.sendMail({ from: env.MAIL_FROM, to: env.DEVIS_TO, replyTo: mail.replyTo, subject: mail.subject, text: mail.text });
}
