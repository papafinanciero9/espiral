import { animate, motion, useDragControls, useMotionValue, useReducedMotion } from 'framer-motion';
import { ChevronLeft, X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useEscritorio } from './ganchos';

interface Props {
  titulo: string;
  /** Subtítulo o contenido fijo bajo el título. */
  cabecera?: ReactNode;
  children: ReactNode;
  pie?: ReactNode;
  alVolver?: (() => void) | undefined;
  alCerrar: () => void;
}

/** Panel inferior en móvil (se arrastra para cerrar) y diálogo centrado en escritorio. */
export function PanelInferior({ titulo, cabecera, children, pie, alVolver, alCerrar }: Props) {
  const id = useId();
  const caja = useRef<HTMLDivElement>(null);
  const escritorio = useEscritorio();
  const quieto = useReducedMotion();
  const arrastre = useDragControls();
  const y = useMotionValue(0);

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const el = caja.current!;
    (el.querySelector<HTMLElement>('[data-foco]') ?? el).focus({ preventScroll: true });
    return () => antes?.isConnected ? antes.focus({ preventScroll: true }) : undefined;
  }, []);

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      (alVolver ?? alCerrar)();
    }
    if (e.key !== 'Tab') return;
    const f = [...caja.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select, a[href], [tabindex="0"]')]
      .filter((x) => x.tabIndex >= 0 && x.offsetParent !== null);
    const [primero, ultimo] = [f[0], f.at(-1)];
    if (e.shiftKey ? document.activeElement === primero || document.activeElement === caja.current : document.activeElement === ultimo) {
      e.preventDefault();
      (e.shiftKey ? ultimo : primero)?.focus();
    }
  };

  const fuera = quieto ? { opacity: 0 } : escritorio ? { opacity: 0, scale: 0.96, y: 14 } : { y: '105%' };
  const boton = 'pulsa grid size-11 shrink-0 place-items-center rounded-full';
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
      <div className="absolute inset-0 touch-none" onClick={alCerrar} />
      <motion.div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        onKeyDown={teclas}
        className="panel shadow-flota relative flex max-h-[92dvh] w-full max-w-[540px] flex-col rounded-t-[28px] outline-none lg:max-h-[86dvh] lg:max-w-[480px] lg:rounded-[28px]"
        style={{ y }}
        initial={fuera}
        animate={quieto ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        exit={{ ...fuera, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }}
        transition={{ type: 'spring', stiffness: 380, damping: 38, mass: 0.9 }}
        drag={escritorio ? false : 'y'}
        dragListener={false}
        dragControls={arrastre}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.04, bottom: 1 }}
        onDragEnd={(_, i) => {
          if (i.offset.y > 130 || i.velocity.y > 550) alCerrar();
          else void animate(y, 0, { type: 'spring', stiffness: 420, damping: 38 });
        }}
      >
        <div className="shrink-0 touch-none px-3 pt-2 lg:touch-auto lg:pt-3" onPointerDown={(e) => !escritorio && arrastre.start(e)}>
          <div className="mx-auto mb-1 h-[5px] w-9 rounded-full bg-relleno-2 lg:hidden" />
          <div className="grid grid-cols-[2.75rem_1fr_2.75rem] items-center">
            {alVolver ? (
              <button type="button" aria-label="Atrás" className={`${boton} hover:bg-relleno`} onClick={alVolver}><ChevronLeft size={23} /></button>
            ) : <span />}
            <h2 id={id} className="truncate text-center text-[1.0625rem] font-semibold tracking-[-0.01em]">{titulo}</h2>
            <button type="button" aria-label="Cerrar" className={boton} onClick={alCerrar}>
              <span className="grid size-[30px] place-items-center rounded-full bg-relleno text-tinta-2"><X size={17} strokeWidth={2.5} /></span>
            </button>
          </div>
        </div>
        {cabecera && <div className="shrink-0 px-5 pt-2">{cabecera}</div>}
        <div className="zona-scroll min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
        {pie && <div className="shrink-0 border-t border-linea px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">{pie}</div>}
      </motion.div>
    </div>
  );
}
