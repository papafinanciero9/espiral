import { motion } from 'framer-motion';
import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react';

type Tono = 'principal' | 'suave' | 'peligro';
const TONOS: Record<Tono, string> = {
  principal: 'bg-tinta text-papel hover:opacity-90',
  suave: 'bg-relleno text-tinta hover:bg-relleno-2',
  peligro: 'bg-relleno text-acento-tinta hover:bg-relleno-2',
};
export function Boton({ tono = 'principal', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tono?: Tono }) {
  return (
    <button
      type="button"
      {...p}
      className={`pulsa flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-5 text-center font-semibold leading-tight disabled:opacity-40 ${TONOS[tono]} ${className}`}
    />
  );
}

/** Control segmentado accesible (grupo de opciones). */
export function Segmentos<T extends string>({ etiqueta, valor, opciones, alCambiar }: {
  etiqueta: string;
  valor: T;
  opciones: readonly { valor: T; texto: ReactNode; nombre?: string }[];
  alCambiar: (v: T) => void;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={etiqueta} className="flex rounded-[14px] bg-relleno p-[3px]">
      {opciones.map((o, i) => {
        const activo = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={activo}
            aria-label={o.nombre}
            tabIndex={activo ? 0 : -1}
            className="relative min-h-[38px] min-w-0 flex-1 rounded-[11px] px-1.5 text-[0.9375rem] font-medium"
            onClick={() => alCambiar(o.valor)}
            onKeyDown={(e) => {
              const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
              if (!paso) return;
              e.preventDefault();
              const j = (i + paso + opciones.length) % opciones.length;
              alCambiar(opciones[j]!.valor);
              (e.currentTarget.parentElement!.children[j] as HTMLElement).focus();
            }}
          >
            {activo && (
              <motion.span
                layoutId={id}
                className="absolute inset-0 rounded-[11px]"
                style={{ background: 'var(--pastilla)', boxShadow: '0 1px 3px rgb(40 28 10 / .16), 0 0 0 .5px rgb(40 28 10 / .06)' }}
                transition={{ type: 'spring', stiffness: 520, damping: 40 }}
              />
            )}
            <span className={`relative flex items-center justify-center gap-1.5 ${activo ? '' : 'text-tinta-2'}`}>{o.texto}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Titulo({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <h2 className="text-[1.3125rem] font-bold tracking-[-0.022em]">{children}</h2>
      {extra && <span className="shrink-0 text-[0.9375rem] text-tinta-2">{extra}</span>}
    </div>
  );
}
