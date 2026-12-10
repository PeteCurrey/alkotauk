'use client';

import { useEffect } from 'react';

/**
 * Ambient CSS loops (ambient-zoom, flag-wind-wave, breathe-*) run forever.
 * On a hidden tab they are pure battery cost, so a class on <body> parks them.
 * Paired with the `body.is-hidden` rule in globals.css.
 */
export default function PauseOnHidden() {
  useEffect(() => {
    const sync = () => {
      document.body.classList.toggle('is-hidden', document.hidden);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      document.body.classList.remove('is-hidden');
    };
  }, []);

  return null;
}
