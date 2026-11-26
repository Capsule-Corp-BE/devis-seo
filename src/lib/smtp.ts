import 'server-only';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import nodemailer, { type Transporter } from 'nodemailer';
import { z } from 'zod';
import type { OutgoingMail } from './mail';

const envSchema = z.object({
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  MAIL_FROM: z.string().min(3),
  DEVIS_TO: z.string().email(),
});

let transporter: Transporter | null = null;

/**
 * Envoie l'e-mail par SMTP. En développement sans SMTP configuré, l'e-mail est
 * écrit dans mail-outbox/ pour pouvoir tester le formulaire sans rien envoyer.
 */
export async function sendMail(mail: OutgoingMail): Promise<void> {
  if (!process.env.SMTP_HOST && process.env.NODE_ENV !== 'production') {
    const dir = path.join(process.cwd(), 'mail-outbox');
    await mkdir(dir, { recursive: true });
    const file = path.join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}.txt`);
    await writeFile(file, `Sujet : ${mail.subject}\nRépondre à : ${mail.replyTo}\n\n${mail.text}\n`);
    console.info(`[devis] SMTP non configuré : e-mail écrit dans ${path.relative(process.cwd(), file)}`);
    return;
  }
  const env = envSchema.parse(process.env);
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE === 'true',
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  await transporter.sendMail({ from: env.MAIL_FROM, to: env.DEVIS_TO, replyTo: mail.replyTo, subject: mail.subject, text: mail.text });
}
