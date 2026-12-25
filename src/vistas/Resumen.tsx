import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Undo2 } from 'lucide-react';
import { useMemo } from 'react';
import { Cifra } from '../componentes/Cifra';
import { Logo } from '../componentes/Logo';
import { proximosCargos, resumenMes } from '../dominio/cargos';
import { euros } from '../dominio/dinero';
import { deIndice, indiceMes, nombreMes, relativo } from '../dominio/fechas';
import { datos } from '../estado/datos';
import { abrir, irAMes, ui } from '../estado/ui';

const cuenta = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function Resumen() {
  const mes = ui.usar((s) => s.mes);
  const subs = datos.usar((s) => s.suscripciones);
  const hoy = datos.usar((s) => s.hoy);
  const actual = indiceMes(hoy.a, hoy.m);
  const r = useMemo(() => resumenMes(subs, mes, hoy), [subs, mes, hoy]);
  const prox = useMemo(() => proximosCargos(subs, hoy, 1)[0], [subs, hoy]);
  const siguiente = useMemo(() => resumenMes(subs, mes + 1, hoy), [subs, mes, hoy]);

  const { a } = deIndice(mes);
  const conAnio = a === hoy.a || Math.abs(mes - actual) < 6 ? '' : ` de ${a}`;
  const titulo =
    r.tiempo === 'actual' ? 'Queda este mes' : r.tiempo === 'futuro' ? `A pagar en ${nombreMes(mes)}${conAnio}` : `Cargos de ${nombreMes(mes)}${conAnio}`;
  const detalle =
    r.cargos.length === 0
      ? 'Ningún cargo previsto'
      : r.tiempo === 'actual'
        ? `${cuenta(r.pendientes.length, 'cargo pendiente', 'cargos pendientes')} · ${euros(r.total)} en total`
        : r.tiempo === 'futuro'
          ? cuenta(r.cargos.length, 'cargo previsto', 'cargos previstos')
          : `${cuenta(r.cargos.length, 'cargo previsto', 'cargos previstos')} con tus suscripciones de hoy`;

  return (
    <section aria-label="Resumen del mes">
      <div className="relative">
        <h1 className="text-[1.0625rem] font-medium text-tinta-2">{titulo}</h1>
        <p className="-ml-[0.04em] text-[clamp(3.25rem,17vw,4.5rem)] leading-[1.06] font-bold tracking-[-0.05em]">
          <Cifra grande centimos={r.tiempo === 'pasado' ? r.total : r.pendiente} />
        </p>
        <p className="mt-1.5 text-[0.9375rem] text-tinta-2" aria-live="polite">{detalle}</p>
        <AnimatePresence>
          {mes !== actual && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 480, damping: 32 }}
              className="absolute -top-2.5 right-0 flex min-h-11 items-center gap-1.5 rounded-full bg-relleno px-4 text-[0.9375rem] font-semibold hover:bg-relleno-2"
              aria-label="Volver al mes actual"
              onClick={() => irAMes(actual)}
            >
              <Undo2 size={16} strokeWidth={2.4} /> Hoy
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 grid grid-cols-2 border-y border-linea">
        <button
          type="button"
          disabled={!prox}
          className="pulsa flex min-h-[62px] min-w-0 items-center gap-2.5 py-2.5 pr-3 text-left"
          onClick={() => prox && abrir({ tipo: 'dia', fecha: prox.fecha })}
        >
          {prox && <Logo icono={prox.sub.icono} nombre={prox.sub.nombre} color={prox.sub.color} tam={34} />}
          <span className="min-w-0">
            <span className="block text-[0.8125rem] text-tinta-2">{prox ? relativo(hoy, prox.fecha) : 'Próximo cargo'}</span>
            <span className="block truncate font-semibold tracking-[-0.01em]">{prox ? prox.sub.nombre : 'Ninguno'}</span>
          </span>
        </button>
        <button
          type="button"
          className="pulsa flex min-h-[62px] min-w-0 items-center justify-between gap-1 border-l border-linea py-2.5 pl-4 text-left"
          onClick={() => irAMes(mes + 1)}
        >
          <span className="min-w-0">
            <span className="block text-[0.8125rem] text-tinta-2">En {nombreMes(mes + 1)}</span>
            <span className="block font-semibold tracking-[-0.01em]"><Cifra centimos={siguiente.total} /></span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-tinta-2" />
        </button>
      </div>
    </section>
  );
}
