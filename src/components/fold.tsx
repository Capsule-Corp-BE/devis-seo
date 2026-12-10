import type { ReactNode } from 'react';
import { SectionLabel, SkewTitle } from '@/components/reveal';

/**
 * Section repliée par défaut. Le « + » du libellé (qui devient « − ») et le titre
 * ouvrent l'explication.
 */
export function Fold({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <details className="fold">
      <summary>
        <SectionLabel>{label}</SectionLabel>
        <SkewTitle text={title} />
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
