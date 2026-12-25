import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { euros, partes } from '../dominio/dinero';

/** Importe que avanza con suavidad hasta su nuevo valor. Los lectores de pantalla solo oyen el final. */
export function Cifra({ centimos, grande = false }: { centimos: number; grande?: boolean }) {
  const [v, setV] = useState(centimos);
  const actual = useRef(centimos);
  const quieto = useReducedMotion();
  useEffect(() => {
    if (quieto) {
      actual.current = centimos;
      setV(centimos);
      return;
    }
    const a = animate(actual.current, centimos, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (x) => {
        actual.current = x;
        setV(Math.round(x));
      },
    });
    return () => a.stop();
  }, [centimos, quieto]);
  const p = partes(v);
  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{euros(centimos)}</span>
      <span aria-hidden className={v === centimos ? undefined : 'cifras'}>
        {grande ? (
          <>
            {p.entero}
            <span className="text-[0.56em] font-semibold tracking-[-0.02em] text-tinta-2">,{p.decimal}&nbsp;€</span>
          </>
        ) : (
          euros(v)
        )}
      </span>
    </span>
  );
}
