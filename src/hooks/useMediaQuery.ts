import { useEffect, useState } from 'react';

/** Tailwind breakpoints, kept in sync with tailwind.config.js defaults. */
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;

export function useMediaQuery(query: string): boolean {
  const get = () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** ≥ 768px – tablet and up */
export const useIsTabletUp = () => useMediaQuery(`(min-width: ${BREAKPOINTS.md}px)`);
/** ≥ 1024px – laptop / desktop */
export const useIsDesktop = () => useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`);
