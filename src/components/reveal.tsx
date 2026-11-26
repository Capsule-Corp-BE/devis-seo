import type { CSSProperties, ReactNode } from 'react';

/** Délai d'apparition passé en propriété personnalisée (seul style en ligne autorisé). */
export const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/** Titre découpé en mots qui montent l'un après l'autre. Le texte lu reste identique. */
export function SkewTitle({ as: Tag = 'h2', text, className }: { as?: 'h1' | 'h2'; text: string; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag className={className} data-reveal="skew">
      {words.map((w, i) => (
        <span key={i}>
          <span className="w">
            <span style={delay(i * 55)}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}

/** Surlignage plein : `b` pour une bonne nouvelle, `o` pour un point d'attention. */
export function Hl({ tone, children }: { tone: 'b' | 'o'; children: ReactNode }) {
  return (
    <mark className={`hl hl-${tone}`} data-reveal="hl">
      {children}
    </mark>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="label" data-reveal="fade">
      {children}
    </div>
  );
}
