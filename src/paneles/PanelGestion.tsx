import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { Boton } from '../componentes/basicos';
import { useEntrada } from '../componentes/ganchos';
import { Logo } from '../componentes/Logo';
import { PanelInferior } from '../componentes/PanelInferior';
import { diaMesCorto, MESES } from '../dominio/fechas';
import { proximoDe } from '../dominio/cargos';
import { euros } from '../dominio/dinero';
import type { Suscripcion } from '../dominio/tipos';
import { alternarPausa } from '../estado/acciones';
import { datos } from '../estado/datos';
import { abrir } from '../estado/ui';
import type { PropsPanel } from './Paneles';

export function PanelGestion(p: PropsPanel) {
  const subs = datos.usar((s) => s.suscripciones);
  const hoy = datos.usar((s) => s.hoy);
  const entrada = useEntrada();
  const orden = useMemo(() => [...subs].sort((x, y) => x.nombre.localeCompare(y.nombre, 'es')), [subs]);
  const grupos = [
    { titulo: 'Activas', lista: orden.filter((s) => !s.pausada) },
    { titulo: 'En pausa', lista: orden.filter((s) => s.pausada) },
  ].filter((g) => g.lista.length);
  const cuando = (s: Suscripcion) =>
    s.pausada ? 'No cuenta en los totales' : s.periodo === 'anual' ? `Cada ${s.dia} de ${MESES[s.mes! - 1]}${(s.primerAnio ?? 0) > hoy.a ? ` · desde ${s.primerAnio}` : ''}` : `Cada día ${s.dia} · ${diaMesCorto(proximoDe(s, hoy))}`;
  return (
    <PanelInferior {...p} titulo="Tus suscripciones" pie={<Boton className="w-full" onClick={() => abrir({ tipo: 'catalogo' })}><Plus size={19} strokeWidth={2.5} /> Añadir suscripción</Boton>}>
      {subs.length === 0 && <p className="py-12 text-center text-tinta-2">Aún no has añadido ninguna suscripción.</p>}
      {grupos.map((g) => (
        <section key={g.titulo} className="mb-4">
          <h3 className="flex justify-between text-[0.9375rem] font-semibold text-tinta-2">{g.titulo}<span className="font-normal">{g.lista.length}</span></h3>
          <ul>
            <AnimatePresence initial={false} mode="popLayout">
              {g.lista.map((s, i) => (
                <motion.li key={s.id} layout="position" {...entrada(i)} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="flex items-center gap-1 border-b border-linea last:border-0">
                  <button type="button" aria-label={`Editar ${s.nombre}`} className={`flex min-h-[66px] min-w-0 flex-1 items-center gap-3.5 text-left active:opacity-60 ${s.pausada ? 'opacity-70' : ''}`} onClick={() => abrir({ tipo: 'formulario', sub: s })}>
                    <Logo icono={s.icono} nombre={s.nombre} color={s.color} tam={42} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold tracking-[-0.012em]">{s.nombre}</span>
                      <span className="block truncate text-sm text-tinta-2">{cuando(s)}</span>
                    </span>
                    <span className="cifras shrink-0 text-right font-semibold">{euros(s.centimos)}</span>
                  </button>
                  <button type="button" aria-label={s.pausada ? `Reactivar ${s.nombre}` : `Pausar ${s.nombre}`} className="pulsa -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-tinta-2 hover:bg-relleno" onClick={() => alternarPausa(s)}>
                    {s.pausada ? <Play size={18} /> : <Pause size={18} />}
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </PanelInferior>
  );
}
