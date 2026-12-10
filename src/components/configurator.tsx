'use client';

import { delay } from './reveal';
import { useQuote } from './quote-context';
import {
  COMMITMENT_MONTHS,
  EXTRA_CONTENT_MAX,
  formatEur,
  isIncluded,
  KEYWORD_MAX,
  KEYWORD_STEP,
  OPTION_IDS,
  OPTIONS,
  PACK_IDS,
  PACKS,
  prices,
  type SiteKind,
  type SiteOrigin,
  type Zone,
} from '@/lib/pricing';

const SITES: { value: SiteKind; title: string; hint: string }[] = [
  { value: 'vitrine', title: 'Site vitrine', hint: 'Vous présentez vos services, en français.' },
  { value: 'bilingue', title: 'Site en français et néerlandais', hint: 'Vous visez des clients des deux côtés du pays.' },
  { value: 'shop', title: 'Boutique en ligne', hint: 'Vous vendez directement sur votre site.' },
];
const ORIGINS_UI: { value: SiteOrigin; title: string; hint: string }[] = [
  { value: 'capsule', title: 'capsule corp', hint: 'Nous avons réalisé votre site, ou nous l’hébergeons.' },
  { value: 'ailleurs', title: 'Un autre prestataire, ou vous-même', hint: 'Votre site a été fait ou est hébergé ailleurs.' },
];
const ZONES_UI: { value: Zone; title: string; hint: string }[] = [
  { value: 'ville', title: 'Dans ma ville et alentours', hint: 'Liège, Namur, Charleroi…' },
  { value: 'region', title: 'Dans ma région', hint: 'Wallonie, Bruxelles, plusieurs villes.' },
  { value: 'pays', title: 'Dans toute la Belgique, ou plus', hint: 'Un marché national ou international.' },
];

function StepHead({ n, title }: { n: string; title: string }) {
  return (
    <legend className="step-title">
      <span className="step-head">
        <span className="n">{n}</span>
        <h3>{title}</h3>
      </span>
    </legend>
  );
}

export function Configurator() {
  const { selection: sel, quote: q, recommended, update, choosePack } = useQuote();
  const pack = PACKS[sel.pack];
  const extraKw = q.keywords - pack.keywords;

  return (
    <div className="config">
      <div className="steps">
        <fieldset className="step" data-reveal="wipe" style={delay(0)}>
          <StepHead n="01" title="Quel est votre site ?" />
          <div className="choices">
            {SITES.map((s) => (
              <label className="choice" key={s.value}>
                <input type="radio" name="site" id={`site-${s.value}`} value={s.value} checked={sel.site === s.value} onChange={() => update({ site: s.value })} />
                <span className="box">
                  <b>{s.title}</b>
                  <small>{s.hint}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="step" data-reveal="wipe" style={delay(120)}>
          <StepHead n="02" title="Qui a réalisé votre site ?" />
          <div className="choices">
            {ORIGINS_UI.map((o) => (
              <label className="choice" key={o.value}>
                <input
                  type="radio"
                  name="origin"
                  id={`origin-${o.value}`}
                  value={o.value}
                  checked={sel.origin === o.value}
                  onChange={() => update({ origin: o.value })}
                  aria-describedby="origin-note"
                />
                <span className="box">
                  <b>{o.title}</b>
                  <small>{o.hint}</small>
                </span>
              </label>
            ))}
          </div>
          <p className="note" id="origin-note">
            {sel.origin === 'capsule' ? (
              <>
                <strong>Parfait :</strong> nous avons déjà la main sur votre site, nos développeurs peuvent le corriger directement.
              </>
            ) : (
              <>
                <strong>Nous ne travaillons le référencement que sur les sites que nous avons réalisés ou que nous hébergeons.</strong> C&apos;est ce qui
                nous permet de corriger le site nous-mêmes. Si le vôtre vient d&apos;ailleurs, nous vous proposerons d&apos;abord de le reprendre chez
                nous : migration ou refonte, sur devis séparé. L&apos;estimation affichée vaut pour le référencement, une fois votre site chez nous.
              </>
            )}
          </p>
        </fieldset>

        <fieldset className="step" data-reveal="wipe" style={delay(240)}>
          <StepHead n="03" title="Où sont vos clients ?" />
          <div className="choices">
            {ZONES_UI.map((z) => (
              <label className="choice" key={z.value}>
                <input type="radio" name="zone" id={`zone-${z.value}`} value={z.value} checked={sel.zone === z.value} onChange={() => update({ zone: z.value })} />
                <span className="box">
                  <b>{z.title}</b>
                  <small>{z.hint}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="step" data-reveal="wipe" style={delay(360)}>
          <StepHead n="04" title="Choisissez votre formule" />
          <div className="packs">
            {PACK_IDS.map((id) => {
              const p = PACKS[id];
              return (
                <label className="choice pack" key={id}>
                  <input type="radio" name="pack" id={`pack-${id}`} value={id} checked={sel.pack === id} onChange={() => choosePack(id)} />
                  <span className="box">
                    {recommended === id ? <span className="reco">Conseillé pour vous</span> : null}
                    <b>{p.name}</b>
                    <small>{p.audience}</small>
                    <span className="geo-inc">✓ Google + IA (GEO) inclus</span>
                    <span className="price">
                      {id === 'perf' ? <small>dès </small> : null}
                      {formatEur(p.price)}
                      <small> /mois</small>
                    </span>
                    <ul>
                      {p.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="step" data-reveal="wipe" style={delay(480)}>
          <StepHead n="05" title="Ajustez à votre besoin" />
          <div className="adjust">
            <div className="row">
              <div className="row-top">
                <label htmlFor="kw">Mots-clés suivis chaque mois</label>
                <output id="kw-out" htmlFor="kw" className="tnum">
                  {q.keywords}
                </output>
              </div>
              <input
                type="range"
                id="kw"
                min={pack.keywords}
                max={KEYWORD_MAX}
                step={KEYWORD_STEP}
                value={q.keywords}
                aria-describedby="kw-help"
                onChange={(e) => update({ keywords: Number(e.target.value) })}
              />
              <p className="help" id="kw-help">
                {extraKw > 0
                  ? `${pack.keywords} inclus, ${extraKw} en plus (${formatEur(prices.keywordStep)} par tranche de ${KEYWORD_STEP}).`
                  : `${pack.keywords} mots-clés inclus dans le ${pack.name}. Par tranche de ${KEYWORD_STEP} en plus : ${formatEur(prices.keywordStep)} par mois.`}
              </p>
            </div>

            <div className="row">
              <div className="row-top">
                <span className="lbl" id="ct-lbl">
                  Contenus en plus chaque mois
                </span>
                <div className="stepper" role="group" aria-labelledby="ct-lbl" aria-describedby="ct-help">
                  <button type="button" aria-label="Un contenu de moins" disabled={q.extraContents <= 0} onClick={() => update({ extraContents: q.extraContents - 1 })}>
                    −
                  </button>
                  <output className="tnum" aria-live="polite">
                    {q.extraContents}
                  </output>
                  <button
                    type="button"
                    aria-label="Un contenu de plus"
                    disabled={q.extraContents >= EXTRA_CONTENT_MAX}
                    onClick={() => update({ extraContents: q.extraContents + 1 })}
                  >
                    +
                  </button>
                </div>
              </div>
              <p className="help" id="ct-help">
                Votre formule comprend déjà des contenus, à un rythme fixé ensemble après l&apos;audit. Pour publier plus vite, ajoutez des contenus : une
                nouvelle page ou un article de conseil, rédigé pour vous et relu par un humain. {formatEur(prices.extraContent)} par contenu supplémentaire,
                chaque mois.
              </p>
            </div>

            <fieldset className="row">
              <legend className="lbl">Fréquence du rapport</legend>
              <div className="choices">
                <label className="choice">
                  <input type="radio" name="freq" id="freq-m" checked={sel.frequency === 'mensuel'} onChange={() => update({ frequency: 'mensuel' })} />
                  <span className="box">
                    <b>Chaque mois</b>
                    <small>Inclus dans toutes les formules.</small>
                  </span>
                </label>
                <label className="choice">
                  <input type="radio" name="freq" id="freq-q" checked={sel.frequency === 'quinzaine'} onChange={() => update({ frequency: 'quinzaine' })} />
                  <span className="box">
                    <b>Toutes les deux semaines</b>
                    <small>+{formatEur(prices.fortnightlyReport)} par mois. Pour suivre de près une période importante.</small>
                  </span>
                </label>
              </div>
            </fieldset>

            <fieldset className="row">
              <legend className="lbl">Services complémentaires</legend>
              <div className="checks">
                {OPTION_IDS.map((id) => {
                  const o = OPTIONS[id];
                  const inc = isIncluded(id, sel.pack);
                  return (
                    <label className="check" key={id} htmlFor={`opt-${id}`}>
                      <input
                        type="checkbox"
                        id={`opt-${id}`}
                        checked={inc || sel.options.includes(id)}
                        disabled={inc}
                        onChange={(e) => update({ options: e.target.checked ? [...sel.options, id] : sel.options.filter((x) => x !== id) })}
                      />
                      <span>
                        <b>{o.name}</b>
                        <small>{o.description}</small>
                      </span>
                      <span className={inc ? 'c-price inc' : 'c-price'}>{inc ? 'Inclus' : `+${formatEur(o.price)}/mois`}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </fieldset>
      </div>

      <Summary />
    </div>
  );
}

function Summary() {
  const { selection: sel, quote: q } = useQuote();
  return (
    <aside className="summary" aria-label="Votre estimation" data-reveal="wipe">
      <div className="label">Votre estimation</div>
      <h3>{q.pack.name}</h3>
      <div className="big" aria-live="polite">
        <strong className="tnum">{formatEur(q.monthly)}</strong>
        <span>HT par mois</span>
      </div>
      <div className="lines">
        <div className="line">
          <span>{q.pack.name}</span>
          <span>{formatEur(q.pack.price)}</span>
        </div>
        {q.lines.map((l) => (
          <div className="line" key={l.label}>
            <span>{l.label}</span>
            <span>+{formatEur(l.amount)}</span>
          </div>
        ))}
      </div>
      <div className="sep" />
      <div className="totals">
        <div>
          <span>Audit de départ</span>
          <strong className="tnum">{formatEur(q.audit)}</strong>
          <span>une seule fois</span>
        </div>
        <div>
          <span>Total sur {COMMITMENT_MONTHS} mois</span>
          <strong className="tnum">{formatEur(q.total)}</strong>
          <span>audit compris</span>
        </div>
      </div>
      <p className="fine">
        L&apos;audit est déduit de votre premier mois ({formatEur(q.deduction)} de remise). {q.keywords} mots-clés suivis, contenus à un rythme {q.pack.pace}
        {q.extraContents ? ` + ${q.extraContents} par mois` : ''}, GEO inclus, rapport {sel.frequency === 'quinzaine' ? 'toutes les deux semaines' : 'mensuel'}.
        Montants HT, TVA 21 % en sus.
      </p>
      {sel.origin === 'ailleurs' ? <p className="sea-flag">+ Reprise de votre site chez nous : migration ou refonte, sur devis séparé.</p> : null}
      {sel.sea ? <p className="sea-flag">+ Publicité Google : proposition sur devis, selon votre budget.</p> : null}
      <a className="sea-link" href="#sea">
        Besoin de clients tout de suite ? Voir l&apos;offre publicité Google
      </a>
      <a className="btn" href="#demande">
        envoyer ma demande
      </a>
    </aside>
  );
}
