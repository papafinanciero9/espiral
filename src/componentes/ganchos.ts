import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'framer-motion';

export function useMedia(consulta: string) {
  return useSyncExternalStore(
    (f) => {
      const m = matchMedia(consulta);
      m.addEventListener('change', f);
      return () => m.removeEventListener('change', f);
    },
    () => matchMedia(consulta).matches,
  );
}
export const useEscritorio = () => useMedia('(min-width: 1024px)');

/** Entrada escalonada y breve para listas. */
export function useEntrada() {
  const quieto = useReducedMotion();
  return (i: number) =>
    quieto
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0, transition: { duration: 0.34, delay: Math.min(i, 9) * 0.028, ease: [0.22, 1, 0.36, 1] as const } },
        };
}
