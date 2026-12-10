import Image from 'next/image';
import { Configurator } from '@/components/configurator';
import { QuoteProvider } from '@/components/quote-context';
import { RequestForm } from '@/components/request-form';
import { Fold } from '@/components/fold';
import { delay, Hl, SectionLabel, SkewTitle } from '@/components/reveal';
import { ScrollBuild } from '@/components/scroll-build';
import { SeaToggle } from '@/components/sea-toggle';
import { COMMITMENT_MONTHS, formatContents, formatEur, PACKS, prices } from '@/lib/pricing';

const NAV = [
  ['#seo-sea', 'seo ou publicité ?'],
  ['#mots-cles', 'les mots-clés'],
  ['#deroulement', 'le déroulement'],
  ['#rapport', 'le rapport mensuel'],
  ['#devis', 'composer mon devis'],
  ['#sea', 'publicité google'],
  ['#faq', 'questions fréquentes'],
] as const;

const STEPS = [
  ['Faire connaissance', 'Semaine 1', 'Vos objectifs (appels, demandes de devis, ventes), votre zone, vos concurrents. Vous nous donnez accès à votre fiche Google et à Google Search Console.'],
  ['Auditer votre site', 'Semaines 1 à 3', "Technique, contenus, concurrence, fiche Google et présence dans les IA. Vous recevez un rapport clair et un plan d'action sur 90 jours."],
  ['Choisir les mots-clés', 'Semaine 3', 'La liste des recherches qui amènent des clients, chacune reliée à une page de votre site, existante ou à créer.'],
  ['Corriger le site', 'Mois 1 et 2', null],
  ['Publier et optimiser', 'Chaque mois', 'Nouvelles pages, articles de conseil et pages existantes améliorées, écrits pour Google et pour être cités par les IA. Vous pouvez relire avant publication.'],
  ['Mesurer et ajuster', 'Chaque mois', 'Le rapport mensuel montre ce qui a été fait et ce que ça a donné. On fixe ensemble les priorités du mois suivant.'],
] as const;

const REPORT = [
  ['Vos positions', 'Où vous apparaissez sur chaque mot-clé suivi, et l’évolution.'],
  ['Vos visites depuis Google', 'Combien de personnes vous ont vu, et combien ont cliqué.'],
  ['Vos contacts', 'Appels et demandes de devis venus de Google et de votre fiche.'],
  ['Votre présence dans les IA', 'Si ChatGPT, Perplexity ou Google citent votre entreprise.'],
  ['Les actions réalisées', 'La liste de ce que nous avons corrigé, écrit et publié.'],
  ['Le plan du mois suivant', 'Ce que nous allons faire ensuite, et pourquoi.'],
] as const;

const FAQ: [string, React.ReactNode][] = [
  [
    'Vous travaillez sur n’importe quel site ?',
    <>
      Non. Nous ne faisons le référencement que des <Hl tone="o">sites que nous avons réalisés ou que nous hébergeons</Hl>. C&apos;est ce qui nous
      permet de corriger le site nous-mêmes, sans dépendre d&apos;un autre prestataire. Si votre site a été fait ailleurs, nous vous proposons
      d&apos;abord de le reprendre chez nous, par une migration ou une refonte, sur devis séparé.
    </>,
  ],
  [
    'Quand vais-je voir des résultats ?',
    <>
      Les premiers signes (plus d&apos;apparitions dans Google, premières positions qui montent) arrivent souvent après quelques semaines. Pour un effet net
      sur vos contacts, comptez 3 à 6 mois. Nous travaillons donc sur {COMMITMENT_MONTHS} mois minimum, le temps de dérouler le plan d&apos;action de
      l&apos;audit. Ensuite, vous restez libre chaque mois.
    </>,
  ],
  [
    'Combien de contenus publiez-vous chaque mois ?',
    <>
      Ça dépend de votre formule : {formatContents(PACKS.local.contents)} par mois dans le {PACKS.local.name},{' '}
      {formatContents(PACKS.growth.contents)} dans le {PACKS.growth.name} et {formatContents(PACKS.perf.contents)} dans le {PACKS.perf.name}. Pour
      publier plus, chaque contenu supplémentaire coûte {formatEur(prices.extraContent)} par mois. Nous choisissons les sujets ensemble après l&apos;audit.
    </>,
  ],
  [
    'Qui rédige, et est-ce que je relis avant publication ?',
    'Nous rédigeons et publions pour vous. Nous vous posons quelques questions pour ajouter votre expertise (prix, exemples, photos), et vous pouvez relire chaque contenu avant sa mise en ligne.',
  ],
  [
    'Vous vous occupez de ma fiche Google ?',
    "Oui, dans toutes les formules : informations à jour, photos, catégories, et des pages par ville ou par zone quand c'est utile. La réponse à vos avis clients reste entre vos mains : c'est votre voix, et vos clients la reconnaissent.",
  ],
  [
    "C'est quoi, le GEO ?",
    "C'est le travail pour que les assistants IA (ChatGPT, Perplexity, les résumés IA de Google) citent votre entreprise dans leurs réponses. Il est inclus dans toutes nos formules, et le rapport mensuel montre si les IA parlent de vous.",
  ],
  [
    'Vous garantissez la première place sur Google ?',
    <>
      Non. Personne ne contrôle le classement de Google, et <Hl tone="o">un prestataire qui le promet vous ment</Hl>. Nous nous engageons sur le travail
      réalisé et sur la transparence : chaque action figure dans votre rapport.
    </>,
  ],
];

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8.5l3 3 7-7" fill="none" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <div className="grid-lines" aria-hidden="true" />
      <header className="hero">
        <div className="wrap">
          <div className="hero-top">
            <Image className="logo" src="/capsulecorp-symbole.png" alt="capsule corp" width={64} height={64} priority />
            <span className="tag" data-reveal="fade">
              seo · geo · sea
            </span>
          </div>
          <div className="hero-main">
            <p className="eyebrow" data-reveal="fade">
              {'// référencement naturel'}
            </p>
            <SkewTitle as="h1" text="votre référencement, sur mesure" />
            <span className="bar" aria-hidden="true" data-reveal="wipe" style={delay(500)} />
            <p data-reveal="fade" style={delay(300)}>
              Comprenez en cinq minutes ce qu&apos;est le SEO, ce qu&apos;il peut faire pour vous, et composez la formule qui vous convient. Le prix se calcule
              au fur et à mesure.
            </p>
            <div className="hero-actions" data-reveal="fade" style={delay(450)}>
              <a className="btn" href="#devis">
                composer mon devis
              </a>
            </div>
          </div>
          <div className="hero-hatch" aria-hidden="true" data-reveal="wipe" style={delay(200)}>
            <span />
          </div>
          <nav aria-label="Sections" data-reveal="wipe" style={delay(600)}>
            {NAV.map(([href, label]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <QuoteProvider>
        <main>
          <section className="block block-fold" id="seo-sea">
            <div className="wrap">
              <Fold label="1 · Comprendre" title="Référencement naturel ou publicité : deux façons d'apparaître sur Google">
                <p className="lead" data-reveal="fade">
                  Le <strong>SEO</strong> (de l&apos;anglais <em>Search Engine Optimization</em>) et le <strong>référencement naturel</strong>, c&apos;est{' '}
                  <Hl tone="b">la même chose</Hl> : faire en sorte que Google choisisse de montrer votre site, sans que vous payiez pour chaque visite. Il ne faut
                  pas le confondre avec le <strong>SEA</strong>, le référencement payant : les annonces Google Ads, <Hl tone="o">où vous payez chaque clic</Hl>.
                </p>

                <div className="serp-grid">
                  <div className="serp" role="img" aria-label="Exemple de page de résultats Google pour « plombier liège » : annonces payantes, carte, puis résultats naturels" data-reveal="wipe">
                    <div className="searchbar">
                      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                        <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                        <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                      plombier liège
                    </div>
                    <div className="zone ads">
                      <div className="zone-tag">Annonces payantes · SEA</div>
                      <div className="res">
                        <span className="sp">Sponsorisé</span>
                        <span className="t">Dépannage plomberie 24h/24</span>
                        <span className="u">www.exemple-depannage.be</span>
                      </div>
                      <div className="res">
                        <span className="sp">Sponsorisé</span>
                        <span className="t">Plombier agréé, devis gratuit</span>
                        <span className="u">www.exemple-plombier.be</span>
                      </div>
                    </div>
                    <div className="zone local">
                      <div className="zone-tag">Carte · SEO local</div>
                      <div className="map">
                        <div className="pin">●</div>
                        <div className="res">
                          <span className="t">Plomberie Dupont</span>
                          <span className="u">4,8 ★ · 112 avis · Liège · ouvert</span>
                        </div>
                      </div>
                    </div>
                    <div className="zone seo">
                      <div className="zone-tag">Résultats naturels · SEO</div>
                      <div className="res">
                        <span className="t">Plombier à Liège : interventions et tarifs</span>
                        <span className="u">www.plomberie-dupont.be</span>
                      </div>
                      <div className="res">
                        <span className="t">Fuite d&apos;eau : que faire en attendant le plombier ?</span>
                        <span className="u">www.plomberie-dupont.be/conseils</span>
                      </div>
                    </div>
                  </div>

                  <div className="explain">
                    <div className="item" data-reveal="wipe" style={delay(0)}>
                      <i className="dot dot-ads" />
                      <div>
                        <h3>Les annonces (SEA)</h3>
                        <p>
                          Vous payez à chaque clic. Vous apparaissez dès demain, et <Hl tone="o">vous disparaissez le jour où le budget s&apos;arrête</Hl>.
                        </p>
                      </div>
                    </div>
                    <div className="item" data-reveal="wipe" style={delay(120)}>
                      <i className="dot dot-local" />
                      <div>
                        <h3>La carte (SEO local)</h3>
                        <p>
                          Votre fiche Google, avec vos avis et vos horaires. Elle ne s&apos;achète pas : elle se travaille. Pour un commerce ou un artisan,
                          c&apos;est souvent là que viennent les appels.
                        </p>
                      </div>
                    </div>
                    <div className="item" data-reveal="wipe" style={delay(240)}>
                      <i className="dot dot-seo" />
                      <div>
                        <h3>Les résultats naturels (SEO)</h3>
                        <p>
                          Google classe les sites qu&apos;il juge les plus utiles. Aucun clic n&apos;est facturé. Il faut 3 à 6 mois pour y monter, mais{' '}
                          <Hl tone="b">la place acquise reste quand on arrête de travailler dessus</Hl>.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="compare-wrap" data-reveal="wipe">
                  <table className="compare">
                    <thead>
                      <tr>
                        <td />
                        <th scope="col">Référencement naturel (SEO)</th>
                        <th scope="col">Publicité (SEA)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Ce que vous payez', 'Le travail sur votre site, chaque mois', 'Chaque clic, en plus de la gestion'],
                        ['Premiers résultats', 'Entre 3 et 6 mois', 'Le jour même'],
                        ['Quand vous arrêtez', 'Les positions acquises restent un temps', 'Vous disparaissez immédiatement'],
                        ['Confiance des internautes', 'Élevée : la plupart cliquent sur les résultats naturels', 'Plus faible : l’étiquette « Sponsorisé » est visible'],
                        ['Idéal pour', 'Construire une visibilité durable', 'Lancer une offre, une saison, une promotion'],
                      ].map(([k, a, b]) => (
                        <tr key={k}>
                          <th scope="row">{k}</th>
                          <td>{a}</td>
                          <td>{b}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="note" data-reveal="fade">
                  <strong>Les deux se complètent.</strong> La publicité donne des visites tout de suite, le SEO construit une visibilité qui dure. Ce devis porte
                  sur le SEO ; nous gérons aussi vos campagnes Google Ads. <a href="#sea">Voir l&apos;offre publicité Google</a>
                </p>
                <div className="geo" data-reveal="wipe">
                  <span className="geo-badge">GEO</span>
                  <div>
                    <h3>Être cité par les IA, inclus dans toutes nos formules</h3>
                    <p>
                      De plus en plus de gens posent leur question à ChatGPT, Perplexity ou aux résumés IA de Google plutôt que de parcourir des résultats. Ces
                      outils citent quelques entreprises dans leur réponse. Le GEO (<em>Generative Engine Optimization</em>) consiste à travailler votre site
                      pour en faire partie : des réponses claires aux questions de vos clients, des informations cohérentes partout sur le web, et un suivi
                      chaque mois de ce que les IA disent de vous.
                    </p>
                    <p>
                      Chez nous, <Hl tone="b">ce n&apos;est pas une option</Hl> : chaque formule travaille à la fois Google et les IA.
                    </p>
                  </div>
                </div>
              </Fold>
            </div>
          </section>

          <section className="block block-fold" id="mots-cles">
            <div className="wrap">
              <Fold label="2 · Les mots-clés" title="Un mot-clé, c'est ce que vos clients tapent dans Google">
                <p className="lead" data-reveal="fade">
                  Un mot-clé est une recherche réelle, souvent de plusieurs mots. Nous choisissons ensemble ceux qui amènent des clients, puis nous suivons
                  chaque mois la position de votre site sur chacun d&apos;eux. Les mots-clés n&apos;ont pas tous la même valeur :
                </p>
                <div className="kw-grid">
                  {[
                    ['plombier', 'Générique', 'Beaucoup de recherches, mais très disputé et peu précis : la personne est peut-être à Namur, ou cherche un emploi.', 5, 'très forte'],
                    ['plombier liège urgence', 'Précis et local', null, 3, 'moyenne'],
                    ['fuite chaudière que faire', 'Question', 'Une personne qui cherche une réponse. Un bon article la lui donne, lui fait connaître votre nom, et c’est le type de contenu que citent les IA.', 2, 'faible'],
                  ].map(([chip, title, text, level, label], i) => (
                    <div className="kw" key={String(chip)} data-reveal="wipe" style={delay(i * 120)}>
                      <span className="chip">{chip}</span>
                      <h3>{title}</h3>
                      <p>
                        {text ?? (
                          <>
                            Moins de recherches, mais la personne a besoin de vous maintenant, près de chez vous. <Hl tone="b">C&apos;est souvent ici que se trouvent les clients</Hl>.
                          </>
                        )}
                      </p>
                      <div className="meter" role="img" aria-label={`Concurrence ${label}`}>
                        {[0, 1, 2, 3, 4].map((n) => (
                          <i key={n} className={n < Number(level) ? 'on' : undefined} />
                        ))}
                      </div>
                      <div className="mlabels">
                        <span>Concurrence</span>
                        <span>{label}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <h3 data-reveal="fade">Combien de mots-clés suivre ?</h3>
                <div className="howmany">
                  {[
                    ['30', 'Un commerce ou un artisan dans une ville : vos services × votre zone, plus votre nom.'],
                    ['75', 'Une PME avec plusieurs services ou plusieurs communes, et des articles de conseil.'],
                    ['150 +', 'Une boutique en ligne, un site en français et en néerlandais, ou un secteur très concurrentiel.'],
                  ].map(([n, t], i) => (
                    <div key={n} data-reveal="wipe" style={delay(i * 120)}>
                      <strong className="tnum">{n}</strong>
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
                <p className="help" data-reveal="fade">
                  Plus de mots-clés ne veut pas dire de meilleurs résultats : <Hl tone="b">mieux vaut 30 recherches qui amènent des clients que 300 qui n&apos;en amènent aucun</Hl>.
                </p>
              </Fold>
            </div>
          </section>

          <section className="block block-fold" id="deroulement">
            <div className="wrap">
              <Fold label="3 · Le déroulement" title="Comment se passe une mission, étape par étape">
                <p className="lead" data-reveal="fade">
                  On commence par comprendre votre activité et l&apos;état de votre site. Ensuite, le travail se répète chaque mois, et les priorités
                  s&apos;ajustent selon les résultats.
                </p>
                <ol className="timeline">
                  {STEPS.map(([title, when, text], i) => (
                    <li className="tl" key={title} data-reveal="tl" style={delay(i * 120)}>
                      <span className="tl-num" aria-hidden="true">
                        {i + 1}
                      </span>
                      <div className="tl-card">
                        <div className="tl-head">
                          <h3>{title}</h3>
                          <span className="tl-when">{when}</span>
                        </div>
                        <p>
                          {text ?? (
                            <>
                              <Hl tone="b">Nos développeurs corrigent eux-mêmes</Hl> ce qui freine votre site : vitesse, balises, structure, données pour Google et
                              les IA.
                            </>
                          )}
                        </p>
                      </div>
                    </li>
                  ))}
                  <li className="tl loop" data-reveal="tl">
                    <span className="tl-num" aria-hidden="true">
                      Suite
                    </span>
                    <div className="tl-card">
                      <div className="tl-head">
                        <h3>Et on recommence</h3>
                      </div>
                      <p className="tl-done">Les étapes 5 et 6 se répètent chaque mois. Votre visibilité se construit mois après mois.</p>
                    </div>
                  </li>
                </ol>
              </Fold>
            </div>
          </section>

          <section className="block block-fold" id="rapport">
            <div className="wrap">
              <Fold label="4 · Le suivi" title="Chaque mois, un rapport clair sur ce qui a été fait et ce que ça donne">
                <p className="lead" data-reveal="fade">
                  Le rapport est rédigé en français simple, <Hl tone="b">sans jargon</Hl>. Il répond à deux questions : qu&apos;avons-nous fait pour vous ce
                  mois-ci, et qu&apos;est-ce que ça a changé pour votre activité.
                </p>
                <ul className="report">
                  {REPORT.map(([t, d], i) => (
                    <li key={t} data-reveal="wipe" style={delay(i * 90)}>
                      <Check />
                      <div>
                        <b>{t}</b>
                        <br />
                        <span>{d}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </Fold>
            </div>
          </section>

          <section className="block" id="devis">
            <div className="wrap">
              <SectionLabel>5 · Votre devis</SectionLabel>
              <SkewTitle text="Composez votre formule" />
              <p className="lead" data-reveal="fade">
                Répondez aux deux premières questions : nous vous conseillons une formule. Vous pouvez ensuite l&apos;ajuster à votre besoin.
              </p>
              <Configurator />
            </div>
          </section>

          <section className="block" id="sea">
            <div className="wrap">
              <div className="sea-cta" data-reveal="wipe">
                <div>
                  <div className="label">6 · Publicité Google</div>
                  <h2>Besoin de clients tout de suite ?</h2>
                  <p className="lead">
                    Le SEO prend 3 à 6 mois. Pendant ce temps, des annonces Google Ads peuvent vous amener des demandes dès la première semaine.
                  </p>
                  <ul>
                    <li>Nous créons vos annonces à partir de vos mots-clés et de vos services.</li>
                    <li>
                      <Hl tone="o">Rien n&apos;est diffusé sans votre accord</Hl>, et vous fixez le budget maximum.
                    </li>
                    <li>Chaque mois, le rapport montre ce que la publicité a coûté et rapporté.</li>
                  </ul>
                </div>
                <div className="sea-side">
                  <SeaToggle />
                  <p>Proposition sur devis, selon votre budget publicitaire. Elle sera ajoutée à votre demande.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="block" id="demande">
            <div className="wrap">
              <SectionLabel>7 · Votre demande</SectionLabel>
              <SkewTitle text="Recevez votre devis précis" />
              <p className="lead" data-reveal="fade">
                Laissez-nous vos coordonnées : nous revenons vers vous avec un devis précis et une date pour l&apos;audit. Votre formule est jointe
                automatiquement.
              </p>
              <RequestForm />
            </div>
          </section>

          <section className="block" id="engagements">
            <div className="wrap">
              <SectionLabel>8 · Nos engagements</SectionLabel>
              <SkewTitle text="Ce que nous promettons, et ce que personne ne peut promettre" />
              <div className="promise">
                <div data-reveal="wipe">
                  <h3>Nous nous engageons sur</h3>
                  <ul>
                    <li>Un audit complet de votre site avant de commencer, avec un plan sur 90 jours.</li>
                    <li>Un site que nous connaissons de l&apos;intérieur : nous ne référençons que les sites que nous avons réalisés ou que nous hébergeons.</li>
                    <li>Les corrections techniques faites par nos développeurs, pas seulement recommandées.</li>
                    <li>La transparence : chaque action réalisée figure dans le rapport.</li>
                    <li>
                      Vos comptes (Google, fiche, site) <Hl tone="b">restent à votre nom</Hl>.
                    </li>
                    <li>Après les {COMMITMENT_MONTHS} premiers mois, vous pouvez arrêter avec un mois de préavis.</li>
                  </ul>
                </div>
                <div data-reveal="wipe" style={delay(150)}>
                  <h3>Personne ne peut vous garantir</h3>
                  <ul>
                    <li>
                      Une première place sur Google : <Hl tone="o">c&apos;est Google qui décide, pas l&apos;agence</Hl>.
                    </li>
                    <li>
                      Des résultats en quelques semaines : <Hl tone="o">comptez 3 à 6 mois pour les premiers effets</Hl>.
                    </li>
                    <li>
                      Un nombre de visites : avec les réponses des IA, on peut avoir moins de visites et plus de contacts.{' '}
                      <Hl tone="b">Nous suivons d&apos;abord vos contacts</Hl>.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section className="block" id="faq">
            <div className="wrap">
              <SectionLabel>9 · Questions fréquentes</SectionLabel>
              <SkewTitle text="Ce que nos clients nous demandent" />
              <div className="faq">
                {FAQ.map(([q, a], i) => (
                  <details key={q} data-reveal="wipe" style={delay(i * 90)}>
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section className="block">
            <div className="wrap">
              <div className="final" data-reveal="wipe">
                <SkewTitle text="Vos futurs clients vous cherchent déjà" />
                <p>Composez votre formule et envoyez-nous votre demande. Nous revenons vers vous avec un devis précis et une date pour l&apos;audit.</p>
                <div className="actions">
                  <a className="btn" href="#demande">
                    envoyer ma demande
                  </a>
                  <a className="btn-ghost" href="#devis">
                    composer mon devis
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>
      </QuoteProvider>

      <footer>
        <div className="wrap">
          Estimation indicative, en euros hors TVA (TVA 21 % en sus). Le devis définitif est établi après un premier échange et l&apos;audit de votre site.
          Référencement réservé aux sites réalisés ou hébergés par capsule corp ; la reprise d&apos;un site existant fait l&apos;objet d&apos;un devis séparé.
          Engagement de {COMMITMENT_MONTHS} mois, la durée du plan d&apos;action de l&apos;audit, puis résiliable chaque mois.
        </div>
      </footer>
      <ScrollBuild />
    </>
  );
}
