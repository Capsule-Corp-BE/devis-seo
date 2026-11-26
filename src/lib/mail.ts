import { computeQuote, PACKS, recapText, type Selection } from './pricing';
import type { Contact } from './request-schema';

export interface OutgoingMail {
  subject: string;
  text: string;
  replyTo: string;
}

const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim();

/** E-mail envoyé à l'équipe. Texte brut : rien du formulaire n'est interprété comme du HTML. */
export function buildRequestEmail(contact: Contact, selection: Selection): OutgoingMail {
  const quote = computeQuote(selection);
  const who = oneLine(contact.company ? `${contact.name} (${contact.company})` : contact.name);
  const text = [
    'Nouvelle demande de devis SEO',
    '',
    `Nom : ${oneLine(contact.name)}`,
    contact.company ? `Entreprise : ${oneLine(contact.company)}` : null,
    `E-mail : ${contact.email}`,
    contact.phone ? `Téléphone : ${oneLine(contact.phone)}` : null,
    contact.website ? `Site : ${oneLine(contact.website)}` : null,
    contact.message ? `\nMessage :\n${contact.message}` : null,
    '',
    '---',
    recapText(selection, quote),
  ]
    .filter((l): l is string => l !== null)
    .join('\n');
  return { subject: oneLine(`Devis SEO : ${who} – ${PACKS[selection.pack].name}`), text, replyTo: contact.email };
}
