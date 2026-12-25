import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { quitarAviso, ui, type Aviso as TAviso } from '../estado/ui';

function Pastilla({ aviso }: { aviso: TAviso }) {
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  const contar = () => {
    clearTimeout(reloj.current);
    if (!aviso.fijo) reloj.current = setTimeout(() => quitarAviso(aviso.id), aviso.accion ? 6500 : 3000);
  };
  useEffect(() => {
    contar();
    return () => clearTimeout(reloj.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.16 } }}
      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
      onPointerEnter={() => clearTimeout(reloj.current)} onPointerLeave={contar} onFocus={() => clearTimeout(reloj.current)} onBlur={contar}
      className="pointer-events-auto flex min-h-[50px] max-w-full items-center gap-1 rounded-full bg-tinta py-1 pr-1.5 pl-5 text-[0.9375rem] text-papel shadow-flota"
    >
      <span className="min-w-0 py-2 pr-3">{aviso.texto}</span>
      {aviso.accion && (
        <button type="button" className="pulsa min-h-11 shrink-0 rounded-full px-3.5 font-semibold underline decoration-1 underline-offset-4" onClick={() => { quitarAviso(aviso.id); aviso.accion!.hacer(); }}>
          {aviso.accion.texto}
        </button>
      )}
    </motion.div>
  );
}

export function Avisos() {
  const aviso = ui.usar((s) => s.aviso);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+6.25rem)] z-[60] grid justify-items-center *:[grid-area:1/1] lg:bottom-8">
      <AnimatePresence>{aviso && <Pastilla key={aviso.id} aviso={aviso} />}</AnimatePresence>
    </div>
  );
}
