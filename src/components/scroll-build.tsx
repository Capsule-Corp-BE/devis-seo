'use client';

import { useEffect } from 'react';

/**
 * Fait apparaître les éléments [data-reveal] quand ils arrivent à l'écran.
 * La position est calculée à la main : un bloc masqué par clip-path compte
 * comme invisible pour IntersectionObserver et ne se déclencherait jamais.
 */
export function ScrollBuild() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('js-anim')) return;

    const show = (el: Element) => {
      if (el.classList.contains('shown')) return;
      window.setTimeout(() => el.classList.add('shown'), el.matches('mark') ? 700 : 0);
    };
    let pending = Array.from(document.querySelectorAll('[data-reveal]:not(.shown)'));
    let ticking = false;

    const check = () => {
      ticking = false;
      const limit = window.innerHeight * 0.9;
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0) {
          show(el);
          return false;
        }
        return true;
      });
      if (!pending.length) stop();
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    };
    // Un lien interne révèle toute sa section d'un coup.
    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.('a[href^="#"]');
      const id = a?.getAttribute('href');
      const target = id && id.length > 1 ? document.querySelector(id) : null;
      if (target) target.querySelectorAll('[data-reveal]').forEach(show);
    };
    // Un bloc replié qu'on ouvre montre son contenu tout de suite, sans attendre un défilement.
    const onToggle = (ev: Event) => {
      const d = ev.target as HTMLDetailsElement;
      if (d.open) d.querySelectorAll('[data-reveal]').forEach(show);
    };
    const revealAll = () => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('shown'));
    const stop = () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('click', onClick);
    document.addEventListener('toggle', onToggle, true);
    window.addEventListener('beforeprint', revealAll);
    // Deux images plus tard, pour que l'état de départ soit peint avant l'animation.
    const raf = requestAnimationFrame(() => requestAnimationFrame(check));
    return () => {
      cancelAnimationFrame(raf);
      stop();
      document.removeEventListener('click', onClick);
      document.removeEventListener('toggle', onToggle, true);
      window.removeEventListener('beforeprint', revealAll);
    };
  }, []);
  return null;
}
