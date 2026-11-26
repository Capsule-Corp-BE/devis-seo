'use client';

import { useQuote } from './quote-context';

export function SeaToggle() {
  const { selection, update } = useQuote();
  return (
    <button className="btn-sea" type="button" aria-pressed={selection.sea} onClick={() => update({ sea: !selection.sea })}>
      {selection.sea ? 'ajouté à ma demande ✓' : 'ajouter la publicité google à ma demande'}
    </button>
  );
}
