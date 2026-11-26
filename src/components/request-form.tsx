'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useQuote } from './quote-context';
import { recapText } from '@/lib/pricing';
import type { ContactField } from '@/lib/request-schema';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; message: string } | { kind: 'sent' };
type Errors = Partial<Record<ContactField, string>>;

interface FieldProps {
  id: ContactField;
  label: string;
  type?: string;
  autoComplete?: string;
  inputMode?: 'email' | 'tel' | 'url' | 'text';
  optional?: boolean;
  full?: boolean;
  multiline?: boolean;
  error?: string;
}

function Field({ id, label, type = 'text', autoComplete, inputMode, optional, full, multiline, error }: FieldProps) {
  const errId = `${id}-error`;
  const common = {
    id,
    name: id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errId : undefined,
    required: !optional,
  } as const;
  return (
    <div className={full ? 'field full' : 'field'}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="opt">facultatif</span> : null}
      </label>
      {multiline ? (
        <textarea {...common} maxLength={2000} />
      ) : (
        <input {...common} type={type} autoComplete={autoComplete} inputMode={inputMode} maxLength={200} />
      )}
      {error ? (
        <p className="field-error" id={errId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function RequestForm() {
  const { selection, quote } = useQuote();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [errors, setErrors] = useState<Errors>({});
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const text = (k: string) => String(fd.get(k) ?? '').trim();
    const opt = (k: string) => text(k) || undefined;
    const payload = {
      contact: {
        name: text('name'),
        company: opt('company'),
        email: text('email'),
        phone: opt('phone'),
        website: opt('website'),
        message: opt('message'),
        consent: fd.get('consent') === 'on',
      },
      selection,
      company_url: text('company_url'),
    };

    setStatus({ kind: 'sending' });
    setErrors({});
    try {
      const res = await fetch('/api/demande', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Errors };
      if (res.ok && body.ok) {
        setStatus({ kind: 'sent' });
        requestAnimationFrame(() => doneRef.current?.focus());
        return;
      }
      const fields = body.fields ?? {};
      setErrors(fields);
      setStatus({ kind: 'error', message: body.error ?? "Votre demande n'a pas pu être envoyée. Réessayez dans un instant." });
      const first = Object.keys(fields)[0];
      if (first) formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
    } catch {
      setStatus({ kind: 'error', message: 'Pas de connexion au serveur. Vérifiez votre connexion internet et réessayez.' });
    }
  }

  if (status.kind === 'sent') {
    return (
      <div className="done" ref={doneRef} tabIndex={-1} role="status">
        <h3>Demande envoyée. Merci !</h3>
        <p>Nous revenons vers vous sous deux jours ouvrables avec un devis précis et une date pour l&apos;audit de votre site.</p>
      </div>
    );
  }

  const sending = status.kind === 'sending';
  return (
    <div className="request">
      <form className="form" ref={formRef} onSubmit={onSubmit} noValidate aria-describedby="form-status" data-reveal="wipe">
        <div className="form-grid">
          <Field id="name" label="Nom et prénom" autoComplete="name" error={errors.name} />
          <Field id="company" label="Entreprise" autoComplete="organization" optional error={errors.company} />
          <Field id="email" label="E-mail" type="email" autoComplete="email" inputMode="email" error={errors.email} />
          <Field id="phone" label="Téléphone" type="tel" autoComplete="tel" inputMode="tel" optional error={errors.phone} />
          <Field id="website" label="Adresse de votre site" autoComplete="url" inputMode="url" optional full error={errors.website} />
          <Field id="message" label="Quelque chose à ajouter ?" optional full multiline error={errors.message} />
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="company_url">Ne pas remplir</label>
          <input id="company_url" name="company_url" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="field">
          <label className="consent" htmlFor="consent">
            <input
              type="checkbox"
              id="consent"
              name="consent"
              required
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? 'consent-error' : 'privacy'}
            />
            <span>J&apos;accepte que capsule corp utilise ces informations pour répondre à ma demande.</span>
          </label>
          {errors.consent ? (
            <p className="field-error" id="consent-error">
              {errors.consent}
            </p>
          ) : null}
        </div>
        <p className="privacy" id="privacy">
          Vos coordonnées servent uniquement à vous répondre. Elles ne sont ni revendues ni utilisées pour de la prospection.
        </p>
        <div className="form-actions">
          <button className="btn" type="submit" disabled={sending}>
            {sending ? 'envoi en cours…' : 'envoyer ma demande'}
          </button>
          <p id="form-status" className={status.kind === 'error' ? 'form-status err' : 'form-status'} role={status.kind === 'error' ? 'alert' : undefined} aria-live="polite">
            {status.kind === 'error' ? status.message : sending ? 'Envoi de votre demande…' : ''}
          </p>
        </div>
      </form>
      <div className="recap-box" data-reveal="wipe">
        <div className="label">Ce que vous nous envoyez</div>
        <pre>{recapText(selection, quote)}</pre>
      </div>
    </div>
  );
}
