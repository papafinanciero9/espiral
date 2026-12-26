import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { Titulo } from '../componentes/basicos';
import { ImporteYCuenta, RepartoCuentas } from '../componentes/Cuenta';
import { useEntrada } from '../componentes/ganchos';
import { Logo } from '../componentes/Logo';
import { porCuenta, proximosCargos, resumenMes } from '../dominio/cargos';
import { euros } from '../dominio/dinero';
import { deIndice, diasDelMes, diasEntre, diaYMes, mayuscula, nombreMes, relativo } from '../dominio/fechas';
import type { Cargo, Fecha } from '../dominio/tipos';
import { datos } from '../estado/datos';
import { abrir, ui } from '../estado/ui';

export function FilaCargo({ cargo, hoy, alPulsar }: { cargo: Cargo; hoy: Fecha; alPulsar: () => void }) {
  const { sub, fecha } = cargo;
  const n = diasEntre(hoy, fecha);
  return (
    <button type="button" className="group flex w-full items-center gap-3.5 rounded-xl text-left active:opacity-60" onClick={alPulsar}>
      <Logo icono={sub.icono} nombre={sub.nombre} color={sub.color} tam={42} />
      <span className="flex min-h-[66px] min-w-0 flex-1 items-center gap-3 border-b border-linea group-data-[ultima]:border-0">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold tracking-[-0.012em]">{sub.nombre}</span>
          <span className="block text-[0.875rem] text-tinta-2">
            <span className={n === 0 ? 'font-semibold text-acento-tinta' : n === 1 ? 'font-semibold text-tinta' : ''}>{relativo(hoy, fecha)}</span> · {diaYMes(fecha)}
          </span>
        </span>
        <ImporteYCuenta sub={sub} />
      </span>
    </button>
  );
}

function TodoAlDia({ titulo, siguiente, hoy, logro }: { titulo: string; siguiente: Cargo | undefined; hoy: Fecha; logro: boolean }) {
  return (
    <div className="flex flex-col items-center px-4 pt-7 pb-3 text-center">
      {logro && (
        <motion.span
          initial={{ scale: 0.4, rotate: -18, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 17, delay: 0.08 }}
          className="mb-3.5 grid size-14 place-items-center rounded-full bg-acento text-white"
        >
          <Check size={28} strokeWidth={3} />
        </motion.span>
      )}
      <p className="text-lg font-semibold tracking-[-0.015em]">{titulo}</p>
      {siguiente && (
        <button type="button" className="pulsa mt-1 flex min-h-11 items-center gap-2 rounded-full px-3 text-[0.9375rem] text-tinta-2" onClick={() => abrir({ tipo: 'dia', fecha: siguiente.fecha })}>
          <Logo icono={siguiente.sub.icono} nombre={siguiente.sub.nombre} color={siguiente.sub.color} tam={24} />
          <span>Siguiente: {siguiente.sub.nombre}, {relativo(hoy, siguiente.fecha).toLowerCase()} · {euros(siguiente.sub.centimos)}</span>
        </button>
      )}
    </div>
  );
}

export function ListaCargos() {
  const mes = ui.usar((s) => s.mes);
  const subs = datos.usar((s) => s.suscripciones);
  const hoy = datos.usar((s) => s.hoy);
  const r = useMemo(() => resumenMes(subs, mes, hoy), [subs, mes, hoy]);
  const entrada = useEntrada();
  const lista = r.tiempo === 'pasado' ? r.cargos : r.pendientes;
  const { a, m } = deIndice(mes);

  if (subs.length === 0)
    return (
      <section>
        <Titulo>Próximos cargos</Titulo>
        <p className="mt-2 text-tinta-2">Añade tu primera suscripción y aparecerá en el calendario el día que se renueva.</p>
        <button type="button" className="pulsa mt-4 flex min-h-[50px] items-center gap-2 rounded-2xl bg-tinta px-5 font-semibold text-papel" onClick={() => abrir({ tipo: 'catalogo' })}>
          <Plus size={19} strokeWidth={2.5} /> Añadir suscripción
        </button>
      </section>
    );

  return (
    <section>
      <Titulo extra={r.tiempo === 'actual' ? undefined : mayuscula(nombreMes(mes))}>{r.tiempo === 'pasado' ? 'Cargos del mes' : 'Próximos cargos'}</Titulo>
      <RepartoCuentas partes={porCuenta(lista.map(({ sub }) => ({ sub, centimos: sub.centimos })))} />
      {lista.length === 0 ? (
        <TodoAlDia
          key={mes}
          logro={r.tiempo === 'actual'}
          titulo={r.tiempo === 'actual' ? 'Todo al día este mes' : `Sin cargos en ${nombreMes(mes)}`}
          siguiente={r.tiempo === 'pasado' ? undefined : proximosCargos(subs, r.tiempo === 'actual' ? hoy : { a, m, d: diasDelMes(a, m) }, 1)[0]}
          hoy={hoy}
        />
      ) : (
        <ul key={mes} className="mt-1">
          <AnimatePresence initial={false} mode="popLayout">
            {lista.map((c, i) => (
              <motion.li
                key={c.sub.id}
                layout="position"
                {...entrada(i)}
                exit={{ opacity: 0, x: -28, transition: { duration: 0.2 } }}
                transition={{ layout: { type: 'spring', stiffness: 420, damping: 38 } }}
                className="group"
                data-ultima={i === lista.length - 1 || undefined}
              >
                <FilaCargo cargo={c} hoy={hoy} alPulsar={() => abrir({ tipo: 'formulario', sub: c.sub })} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
