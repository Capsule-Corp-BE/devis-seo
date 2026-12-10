'use client';

import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import {
  asksTranslation,
  AUDIENCES,
  CATALOG_SIZES,
  checkNeeds,
  CONTENT_PACES,
  emptyNeeds,
  GOALS,
  hasSite,
  isShop,
  KEYWORD_SCOPES,
  KEYWORD_SOURCES,
  LANGUAGES,
  needsCities,
  ORIGINS,
  SEA_INTEREST,
  SECTORS,
  SEO_HISTORY,
  SITE_TYPES,
  SOURCES,
  STARTS,
  STEPS,
  TRANSLATIONS,
  WRITERS,
  YES_NO,
  YES_NO_UNKNOWN,
  ZONES,
  type Choice,
  type Needs,
  type NeedsField,
} from '@/lib/needs';
import type { ContactField, FieldErrors, FieldName } from '@/lib/request-schema';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; message: string } | { kind: 'sent' };
type ContactDraft = { name: string; company: string; email: string; phone: string; message: string; consent: boolean };

const LAST = STEPS.length - 1;
const CONTACT_FIELDS: readonly ContactField[] = ['name', 'company', 'email', 'phone', 'message', 'consent'];

function stepOf(field: FieldName): number {
  if ((CONTACT_FIELDS as readonly string[]).includes(field)) return LAST;
  const i = STEPS.findIndex((s) => (s.fields as readonly string[]).includes(field));
  return i === -1 ? LAST : i;
}

// ── Champs ────────────────────────────────────────────────────────────────────

function ErrorText({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p className="field-error" id={`${id}-error`}>
      {error}
    </p>
  ) : null;
}

/**
 * Choix unique ou multiple. Réponses courtes : pastilles côte à côte.
 * Réponses avec une explication : liste de boutons radio ou de cases.
 */
function Options({
  name,
  legend,
  help,
  options,
  value,
  onChange,
  error,
  optional,
}: {
  name: NeedsField;
  legend: string;
  help?: string;
  options: readonly Choice[];
  value: string | readonly string[] | undefined;
  onChange: (v: string) => void;
  error?: string;
  optional?: boolean;
}) {
  const multiple = Array.isArray(value);
  const describedBy = [help ? `${name}-help` : null, error ? `${name}-error` : null].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className="question" id={name} tabIndex={-1} aria-describedby={describedBy}>
      <legend className="lbl">
        {legend}
        {optional ? <span className="opt">facultatif</span> : null}
        {multiple ? <span className="opt">plusieurs choix possibles</span> : null}
      </legend>
      {help ? (
        <p className="help" id={`${name}-help`}>
          {help}
        </p>
      ) : null}
      <div className={options.some((o) => o.hint) ? 'opt-list' : 'pills'}>
        {options.map((o) => {
          const checked = multiple ? (value as readonly string[]).includes(o.value) : value === o.value;
          return (
            <label className="opt-item" key={o.value}>
              <input type={multiple ? 'checkbox' : 'radio'} name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} />
              <span>
                {o.label}
                {o.hint ? <small>{o.hint}</small> : null}
              </span>
            </label>
          );
        })}
      </div>
      <ErrorText id={name} error={error} />
    </fieldset>
  );
}

function TextField({
  id,
  label,
  help,
  value,
  onChange,
  error,
  optional,
  multiline,
  type = 'text',
  autoComplete,
  inputMode,
  maxLength = 200,
  full = true,
}: {
  id: FieldName;
  label: string;
  help?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  optional?: boolean;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: 'email' | 'tel' | 'url' | 'text' | 'numeric';
  maxLength?: number;
  full?: boolean;
}) {
  const describedBy = [help ? `${id}-help` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;
  const common = {
    id,
    name: id,
    value,
    maxLength,
    required: !optional,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  } as const;
  return (
    <div className={full ? 'field full' : 'field'}>
      <label htmlFor={id}>
        {label}
        {optional ? <span className="opt">facultatif</span> : null}
      </label>
      {help ? (
        <p className="help" id={`${id}-help`}>
          {help}
        </p>
      ) : null}
      {multiline ? <textarea {...common} /> : <input {...common} type={type} autoComplete={autoComplete} inputMode={inputMode} />}
      <ErrorText id={id} error={error} />
    </div>
  );
}

// ── Formulaire ────────────────────────────────────────────────────────────────

function NeedsForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [needs, setNeeds] = useState<Needs>(emptyNeeds);
  const [contact, setContact] = useState<ContactDraft>({ name: '', company: '', email: '', phone: '', message: '', consent: false });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const titleRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // À l'ouverture et à chaque changement d'étape : on repart du haut et le titre de l'étape reçoit le focus.
  useEffect(() => {
    if (!open) return;
    bodyRef.current?.scrollTo({ top: 0 });
    titleRef.current?.focus();
  }, [open, step]);

  const set = <K extends NeedsField>(key: K, value: Needs[K]) => {
    setNeeds((n) => ({ ...n, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const toggle = (key: 'languages' | 'goals' | 'sources', value: string) => {
    const current = (needs[key] ?? []) as string[];
    set(key, (current.includes(value) ? current.filter((v) => v !== value) : [...current, value]) as Needs[typeof key]);
  };
  const setC = <K extends keyof ContactDraft>(key: K, value: ContactDraft[K]) => {
    setContact((c) => ({ ...c, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function focusFirst(fields: FieldErrors) {
    const first = Object.keys(fields)[0];
    if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
  }

  function goTo(i: number) {
    setStep(i);
    setStatus({ kind: 'idle' });
  }

  function next() {
    const all = checkNeeds(needs);
    const here: FieldErrors = {};
    for (const f of STEPS[step]!.fields) if (all[f]) here[f] = all[f];
    setErrors(here);
    if (Object.keys(here).length) {
      setStatus({ kind: 'error', message: 'Quelques réponses manquent sur cette étape.' });
      focusFirst(here);
      return;
    }
    goTo(step + 1);
  }

  async function submit() {
    const opt = (s: string) => s.trim() || undefined;
    const payload = {
      contact: {
        name: contact.name.trim(),
        company: opt(contact.company),
        email: contact.email.trim(),
        phone: opt(contact.phone),
        message: opt(contact.message),
        consent: contact.consent,
      },
      needs,
      company_url: String(new FormData(formRef.current!).get('company_url') ?? ''),
    };
    setStatus({ kind: 'sending' });
    setErrors({});
    try {
      const res = await fetch('/api/demande', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: FieldErrors };
      if (res.ok && body.ok) {
        setStatus({ kind: 'sent' });
        requestAnimationFrame(() => doneRef.current?.focus());
        return;
      }
      const fields = body.fields ?? {};
      setErrors(fields);
      const first = Object.keys(fields)[0] as FieldName | undefined;
      if (first && stepOf(first) !== step) goTo(stepOf(first));
      setStatus({ kind: 'error', message: body.error ?? "Votre demande n'a pas pu être envoyée. Réessayez dans un instant." });
      focusFirst(fields);
    } catch {
      setStatus({ kind: 'error', message: 'Pas de connexion au serveur. Vérifiez votre connexion internet et réessayez.' });
    }
  }

  function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (step < LAST) next();
    else void submit();
  }

  if (status.kind === 'sent') {
    return (
      <div className="done" ref={doneRef} tabIndex={-1} role="status">
        <h3>Demande envoyée. Merci !</h3>
        <p>Nous étudions votre besoin et revenons vers vous sous deux jours ouvrables avec un devis personnalisé et une date pour l&apos;audit de votre site.</p>
        <div>
          <button className="btn" type="button" onClick={onClose}>
            fermer
          </button>
        </div>
      </div>
    );
  }

  const e = errors;
  const sending = status.kind === 'sending';
  const current = STEPS[step]!;

  const body: Record<(typeof STEPS)[number]['id'], ReactNode> = {
    site: (
      <>
        <Options name="origin" legend="Qui a réalisé votre site ?" options={ORIGINS} value={needs.origin} onChange={(v) => set('origin', v as Needs['origin'])} error={e.origin} />
        {needs.origin && needs.origin !== 'capsule' ? (
          <p className="note">
            <strong>Nous ne travaillons le référencement que sur les sites que nous avons réalisés ou que nous hébergeons.</strong> C&apos;est ce qui
            nous permet de corriger le site nous-mêmes.{' '}
            {needs.origin === 'aucun'
              ? 'Nous vous proposerons de créer votre site, puis de le référencer.'
              : 'Nous vous proposerons d’abord de reprendre le vôtre chez nous : migration ou refonte.'}
          </p>
        ) : null}
        {hasSite(needs) ? (
          <>
            <TextField id="siteUrl" label="Adresse de votre site" value={needs.siteUrl ?? ''} onChange={(v) => set('siteUrl', v)} error={e.siteUrl} optional autoComplete="url" inputMode="url" />
            <Options name="siteType" legend="Quel type de site ?" options={SITE_TYPES} value={needs.siteType} onChange={(v) => set('siteType', v as Needs['siteType'])} error={e.siteType} />
          </>
        ) : null}
        {isShop(needs) ? (
          <Options name="catalogSize" legend="Combien de produits environ ?" options={CATALOG_SIZES} value={needs.catalogSize} onChange={(v) => set('catalogSize', v as Needs['catalogSize'])} error={e.catalogSize} />
        ) : null}
      </>
    ),
    activite: (
      <>
        <Options name="sector" legend="Votre secteur d'activité" options={SECTORS} value={needs.sector} onChange={(v) => set('sector', v as Needs['sector'])} error={e.sector} />
        {needs.sector === 'autre' ? (
          <TextField id="sectorOther" label="Précisez votre secteur" value={needs.sectorOther ?? ''} onChange={(v) => set('sectorOther', v)} error={e.sectorOther} maxLength={120} />
        ) : null}
        <TextField
          id="services"
          label="Vos 3 à 5 services ou produits principaux"
          help="Un par ligne. Exemple : dépannage de chaudière, installation de pompe à chaleur, entretien annuel."
          value={needs.services ?? ''}
          onChange={(v) => set('services', v)}
          error={e.services}
          multiline
          maxLength={1000}
        />
        <Options name="audience" legend="Vous travaillez avec…" options={AUDIENCES} value={needs.audience} onChange={(v) => set('audience', v as Needs['audience'])} error={e.audience} />
      </>
    ),
    clients: (
      <>
        <Options name="zone" legend="Où sont vos clients ?" options={ZONES} value={needs.zone} onChange={(v) => set('zone', v as Needs['zone'])} error={e.zone} />
        {needsCities(needs) ? (
          <TextField id="cities" label="Quelles villes ou communes ?" help="Exemple : Liège, Seraing, Herstal." value={needs.cities ?? ''} onChange={(v) => set('cities', v)} error={e.cities} maxLength={300} />
        ) : null}
        <Options name="premises" legend="Vos clients viennent-ils chez vous (magasin, cabinet, atelier) ?" options={YES_NO} value={needs.premises} onChange={(v) => set('premises', v as Needs['premises'])} error={e.premises} />
        {needs.premises === 'oui' ? (
          <TextField
            id="premisesCount"
            label="Combien de lieux ?"
            type="number"
            inputMode="numeric"
            full={false}
            value={needs.premisesCount ? String(needs.premisesCount) : ''}
            onChange={(v) => set('premisesCount', v ? Math.max(0, Math.round(Number(v))) || undefined : undefined)}
            error={e.premisesCount}
            maxLength={3}
          />
        ) : null}
        <Options
          name="googleProfile"
          legend="Avez-vous une fiche Google ?"
          help="La fiche qui s'affiche sur Google Maps avec vos horaires et vos avis."
          options={YES_NO_UNKNOWN}
          value={needs.googleProfile}
          onChange={(v) => set('googleProfile', v as Needs['googleProfile'])}
          error={e.googleProfile}
        />
      </>
    ),
    langues: (
      <>
        <Options name="languages" legend="Dans quelles langues voulez-vous être trouvé ?" options={LANGUAGES} value={needs.languages ?? []} onChange={(v) => toggle('languages', v)} error={e.languages} />
        {asksTranslation(needs) ? (
          <Options name="translated" legend="Votre site est-il déjà traduit ?" options={TRANSLATIONS} value={needs.translated} onChange={(v) => set('translated', v as Needs['translated'])} error={e.translated} />
        ) : null}
      </>
    ),
    objectifs: (
      <>
        <Options name="goals" legend="Qu'attendez-vous en priorité ?" options={GOALS} value={needs.goals ?? []} onChange={(v) => toggle('goals', v)} error={e.goals} />
        <Options name="sources" legend="Aujourd'hui, d'où viennent vos clients ?" options={SOURCES} value={needs.sources ?? []} onChange={(v) => toggle('sources', v)} error={e.sources} optional />
        <Options name="seoHistory" legend="Avez-vous déjà travaillé votre référencement ?" options={SEO_HISTORY} value={needs.seoHistory} onChange={(v) => set('seoHistory', v as Needs['seoHistory'])} error={e.seoHistory} />
        <Options
          name="searchConsole"
          legend="Avez-vous accès à Google Search Console ?"
          help="L'outil gratuit de Google qui montre les recherches qui mènent à votre site."
          options={YES_NO_UNKNOWN}
          value={needs.searchConsole}
          onChange={(v) => set('searchConsole', v as Needs['searchConsole'])}
          optional
        />
        <Options name="analytics" legend="Et à Google Analytics ?" options={YES_NO_UNKNOWN} value={needs.analytics} onChange={(v) => set('analytics', v as Needs['analytics'])} optional />
      </>
    ),
    concurrents: (
      <>
        <p className="help">
          Qui sort devant vous quand vous cherchez votre métier sur Google ? Donnez jusqu&apos;à trois noms ou sites. Vous ne savez pas ? Laissez vide :
          nous les identifions pendant l&apos;audit.
        </p>
        <div className="form-grid">
          {(['competitor1', 'competitor2', 'competitor3'] as const).map((id, i) => (
            <TextField key={id} id={id} label={`Concurrent ${i + 1}`} value={needs[id] ?? ''} onChange={(v) => set(id, v)} error={e[id]} optional full={false} />
          ))}
        </div>
      </>
    ),
    'mots-cles': (
      <>
        <p className="help">Les mots-clés sont les recherches que tapent vos futurs clients, par exemple « plombier liège » ou « chaudière en panne ».</p>
        <Options name="keywordSource" legend="Avez-vous déjà une liste de mots-clés ?" options={KEYWORD_SOURCES} value={needs.keywordSource} onChange={(v) => set('keywordSource', v as Needs['keywordSource'])} error={e.keywordSource} />
        {needs.keywordSource === 'liste' ? (
          <TextField id="keywordList" label="Collez votre liste" help="Un mot-clé par ligne." value={needs.keywordList ?? ''} onChange={(v) => set('keywordList', v)} error={e.keywordList} multiline maxLength={4000} />
        ) : null}
        {needs.keywordSource === 'idees' ? (
          <TextField
            id="keywordIdeas"
            label="Que taperait un client pour vous trouver ?"
            help="Trois à cinq recherches, une par ligne."
            value={needs.keywordIdeas ?? ''}
            onChange={(v) => set('keywordIdeas', v)}
            error={e.keywordIdeas}
            multiline
            maxLength={1000}
          />
        ) : null}
        <Options name="keywordScope" legend="Combien de mots-clés voulez-vous suivre ?" options={KEYWORD_SCOPES} value={needs.keywordScope} onChange={(v) => set('keywordScope', v as Needs['keywordScope'])} error={e.keywordScope} />
      </>
    ),
    contenus: (
      <>
        <Options name="writer" legend="Qui rédige les nouveaux contenus ?" options={WRITERS} value={needs.writer} onChange={(v) => set('writer', v as Needs['writer'])} error={e.writer} />
        <Options
          name="contentPace"
          legend="Combien de nouveaux contenus par mois aimeriez-vous ?"
          help="Une nouvelle page ou un article de conseil."
          options={CONTENT_PACES}
          value={needs.contentPace}
          onChange={(v) => set('contentPace', v as Needs['contentPace'])}
          error={e.contentPace}
        />
        <Options
          name="sea"
          legend="La publicité Google (Google Ads) vous intéresse-t-elle ?"
          help="Des annonces payantes pour avoir des clients dès la première semaine, pendant que le référencement monte."
          options={SEA_INTEREST}
          value={needs.sea}
          onChange={(v) => set('sea', v as Needs['sea'])}
          error={e.sea}
        />
        <Options name="start" legend="Quand voulez-vous démarrer ?" options={STARTS} value={needs.start} onChange={(v) => set('start', v as Needs['start'])} error={e.start} />
        <TextField
          id="season"
          label="Une période importante à préparer ?"
          help="Une saison, une ouverture, un lancement…"
          value={needs.season ?? ''}
          onChange={(v) => set('season', v)}
          error={e.season}
          optional
        />
      </>
    ),
    contact: (
      <div className="form-grid">
        <TextField id="name" label="Nom et prénom" autoComplete="name" value={contact.name} onChange={(v) => setC('name', v)} error={e.name} full={false} maxLength={120} />
        <TextField id="company" label="Entreprise" autoComplete="organization" value={contact.company} onChange={(v) => setC('company', v)} error={e.company} optional full={false} maxLength={120} />
        <TextField id="email" label="E-mail" type="email" autoComplete="email" inputMode="email" value={contact.email} onChange={(v) => setC('email', v)} error={e.email} full={false} />
        <TextField id="phone" label="Téléphone" type="tel" autoComplete="tel" inputMode="tel" value={contact.phone} onChange={(v) => setC('phone', v)} error={e.phone} optional full={false} maxLength={40} />
        <TextField id="message" label="Quelque chose à ajouter ?" value={contact.message} onChange={(v) => setC('message', v)} error={e.message} optional multiline maxLength={2000} />
        <div className="field full">
          <label className="consent" htmlFor="consent">
            <input
              type="checkbox"
              id="consent"
              name="consent"
              required
              checked={contact.consent}
              onChange={(ev) => setC('consent', ev.target.checked)}
              aria-invalid={e.consent ? true : undefined}
              aria-describedby={e.consent ? 'consent-error' : 'privacy'}
            />
            <span>J&apos;accepte que capsule corp utilise ces informations pour répondre à ma demande.</span>
          </label>
          <ErrorText id="consent" error={e.consent} />
          <p className="privacy" id="privacy">
            Vos coordonnées servent uniquement à vous répondre. Elles ne sont ni revendues ni utilisées pour de la prospection.
          </p>
        </div>
      </div>
    ),
  };

  return (
    <form className="wizard" ref={formRef} onSubmit={onSubmit} noValidate aria-describedby="form-status">
      <div className="wizard-head">
        <div className="wizard-top">
          <p className="wizard-count">
            Étape {step + 1} sur {STEPS.length}
          </p>
          <button className="wizard-close" type="button" onClick={onClose} aria-label="Fermer (vos réponses sont gardées)">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {/* Seul style en ligne autorisé : une propriété personnalisée calculée. */}
        <div className="wizard-bar" aria-hidden="true" style={{ '--progress': `${((step + 1) / STEPS.length) * 100}%` } as CSSProperties}>
          <span />
        </div>
        <h3 id="needs-step-title" ref={titleRef} tabIndex={-1}>
          {current.title}
        </h3>
      </div>

      <div className="wizard-body" ref={bodyRef}>
        {body[current.id]}

        <div className="hp" aria-hidden="true">
          <label htmlFor="company_url">Ne pas remplir</label>
          <input id="company_url" name="company_url" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      <div className="wizard-foot">
          {step > 0 ? (
            <button className="btn-ghost" type="button" onClick={() => goTo(step - 1)} disabled={sending}>
              précédent
            </button>
          ) : null}
          <button className="btn" type="submit" disabled={sending}>
            {step < LAST ? 'suivant' : sending ? 'envoi en cours…' : 'envoyer ma demande'}
          </button>
        <p id="form-status" className={status.kind === 'error' ? 'form-status err' : 'form-status'} role={status.kind === 'error' ? 'alert' : undefined} aria-live="polite">
          {status.kind === 'error' ? status.message : sending ? 'Envoi de votre demande…' : ''}
        </p>
      </div>
    </form>
  );
}

/**
 * Bouton « décrire mon besoin » et formulaire dans une modale (<dialog> natif :
 * focus piégé, Échap pour fermer, focus rendu au bouton d'origine).
 * Les liens « #demande » de la page ouvrent aussi la modale.
 * Fermer ne perd rien : les réponses restent en mémoire jusqu'au rechargement.
 */
export function NeedsDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    if (!ref.current?.open) ref.current?.showModal();
    setOpen(true);
  };
  const close = () => ref.current?.close();

  useEffect(() => {
    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.('a[href="#demande"]');
      if (!a) return;
      ev.preventDefault();
      show();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <>
      <button className="btn btn-cta" type="button" onClick={show} aria-haspopup="dialog">
        décrire mon besoin
      </button>
      <dialog className="needs-dialog" ref={ref} aria-labelledby="needs-dialog-title needs-step-title" onClose={() => setOpen(false)}>
        <h2 id="needs-dialog-title" className="sr-only">
          Décrire votre besoin
        </h2>
        <NeedsForm open={open} onClose={close} />
      </dialog>
    </>
  );
}
