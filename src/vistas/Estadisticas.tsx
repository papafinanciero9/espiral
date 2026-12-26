import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Segmentos, Titulo } from '../componentes/basicos';
import { Cifra } from '../componentes/Cifra';
import { RepartoCuentas } from '../componentes/Cuenta';
import { useEntrada } from '../componentes/ganchos';
import { Logo } from '../componentes/Logo';
import { CATEGORIAS } from '../datos/catalogo';
import { costeAnual, estadisticas, porCuenta, type Estadisticas as TEstadisticas } from '../dominio/cargos';
import { euros, eurosRedondos } from '../dominio/dinero';
import { deIndice, mayuscula, nombreMes } from '../dominio/fechas';
import type { Categoria } from '../dominio/tipos';
import { datos } from '../estado/datos';
import { abrir, irAMes, irAVista } from '../estado/ui';

/** El color sigue a la categoría, nunca a su posición. */
const COLOR: Record<Categoria, string> = {
  video: 'var(--c1)', musica: 'var(--c2)', nube: 'var(--c3)', ia: 'var(--c4)', trabajo: 'var(--c5)', juegos: 'var(--c6)', otros: 'var(--c7)',
};
const ORDEN = Object.keys(COLOR) as Categoria[];

/** Techo del eje en un número redondo (50, 100, 150, 200, 300…). */
function techo(c: number) {
  const e = Math.max(c / 100, 1);
  const base = 10 ** Math.floor(Math.log10(e));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((k) => k * base).find((k) => k >= e)! * 100;
}

function Prevision({ datos: p }: { datos: TEstadisticas['prevision'] }) {
  const [i, setI] = useState(0);
  const quieto = useReducedMotion();
  const max = techo(Math.max(...p.map((x) => x.total)));
  const x = p[i]!;
  const hayAnual = p.some((y) => y.anual > 0);
  const { a } = deIndice(x.indice);
  return (
    <section className="lg:col-span-2">
      <Titulo>Próximos doce meses</Titulo>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div aria-live="polite">
          <p className="text-[0.9375rem] text-tinta-2">{mayuscula(nombreMes(x.indice))} de {a}</p>
          <p className="text-3xl font-bold tracking-[-0.035em]"><Cifra centimos={x.total} /></p>
          <p className="min-h-[1.3em] text-sm text-tinta-2">
            {x.anual > 0 ? `Incluye ${x.cargos.filter((c) => c.sub.periodo === 'anual').map((c) => c.sub.nombre).join(', ')}` : `${x.cargos.length} ${x.cargos.length === 1 ? 'cargo' : 'cargos'}`}
          </p>
        </div>
        <button type="button" className="pulsa mb-1 flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-relleno px-4 text-[0.9375rem] font-semibold hover:bg-relleno-2" onClick={() => { irAMes(x.indice); irAVista('calendario'); }}>
          Ver mes <ArrowRight size={16} />
        </button>
      </div>
      <div className="relative mt-4 h-[190px]">
        {[1, 0.5].map((k) => (
          <div key={k} className="absolute inset-x-0 border-t border-linea" style={{ bottom: `calc(24px + (100% - 40px) * ${k})` }}>
            <span className="cifras absolute -top-[1.35em] right-0 text-xs text-tinta-2">{eurosRedondos(max * k)}</span>
          </div>
        ))}
        <div role="group" aria-label="Previsión por mes" className="absolute inset-y-0 right-11 left-0 flex">
          {p.map((y, j) => (
            <button
              key={y.indice} type="button" aria-pressed={i === j}
              aria-label={`${mayuscula(nombreMes(y.indice))} de ${deIndice(y.indice).a}: ${euros(y.total)}${y.anual ? `, de ellos ${euros(y.anual)} en pagos anuales` : ''}`}
              className="group flex min-w-0 flex-1 flex-col items-center rounded-lg pt-4"
              onClick={() => setI(j)} onPointerEnter={(e) => e.pointerType === 'mouse' && setI(j)} onFocus={() => setI(j)}
            >
              <span className="flex w-full min-h-0 flex-1 items-end justify-center border-b border-tinta-2/40">
                <motion.span
                  className="flex w-[58%] max-w-6 origin-bottom flex-col justify-end gap-[2px]"
                  style={{ height: `${(y.total / max) * 100}%` }}
                  initial={quieto ? false : { scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.5, delay: j * 0.022, ease: [0.22, 1, 0.36, 1] }}
                >
                  {y.anual > 0 && <span className={`rounded-t-[4px] bg-acento transition-opacity ${i === j ? '' : 'opacity-60'}`} style={{ flexGrow: y.anual, flexBasis: 0 }} />}
                  {y.mensual > 0 && <span className={`transition-colors ${y.anual ? '' : 'rounded-t-[4px]'}`} style={{ flexGrow: y.mensual, flexBasis: 0, background: i === j ? 'var(--tinta)' : 'var(--dato)' }} />}
                </motion.span>
              </span>
              <span className={`h-6 pt-1.5 text-xs leading-none ${i === j ? 'font-bold' : 'text-tinta-2'}`}>{nombreMes(y.indice).charAt(0).toUpperCase()}</span>
            </button>
          ))}
        </div>
      </div>
      {hayAnual && (
        <p className="mt-2 flex gap-5 text-sm text-tinta-2">
          <span className="flex items-center gap-2"><i className="size-2.5 rounded-[3px]" style={{ background: 'var(--dato)' }} />Mensuales</span>
          <span className="flex items-center gap-2"><i className="size-2.5 rounded-[3px] bg-acento" />Anuales</span>
        </p>
      )}
    </section>
  );
}

function Reparto({ e }: { e: TEstadisticas }) {
  const [foco, setFoco] = useState<Categoria | null>(null);
  const partes = ORDEN.map((c) => e.porCategoria.find((x) => x.categoria === c)).filter((x) => x !== undefined);
  const pct = (n: number) => `${Math.round((n / e.anual) * 100)} %`;
  return (
    <section>
      <Titulo extra="Al año">Distribución</Titulo>
      <div className="mt-4 flex h-7 gap-[2px]" aria-hidden>
        {partes.map((x) => (
          <motion.span
            key={x.categoria} layout
            className="min-w-[3px] cursor-pointer rounded-[4px] transition-opacity"
            style={{ flex: `${x.anual} 1 0`, background: COLOR[x.categoria], opacity: foco && foco !== x.categoria ? 0.28 : 1 }}
            onClick={() => setFoco(foco === x.categoria ? null : x.categoria)}
          />
        ))}
      </div>
      <ul className="mt-2">
        {e.porCategoria.map((x) => (
          <li key={x.categoria}>
            <button type="button" aria-pressed={foco === x.categoria} className={`flex min-h-12 w-full items-center gap-3 text-left transition-opacity ${foco && foco !== x.categoria ? 'opacity-45' : ''}`} onClick={() => setFoco(foco === x.categoria ? null : x.categoria)}>
              <span className="size-3 shrink-0 rounded-[4px]" style={{ background: COLOR[x.categoria] }} />
              <span className="min-w-0 flex-1 truncate">{CATEGORIAS[x.categoria]}</span>
              <span className="cifras text-tinta-2">{pct(x.anual)}</span>
              <span className="cifras w-[5.4rem] text-right font-semibold">{euros(x.anual)}</span>
            </button>
            {foco === x.categoria && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="-mt-1 pb-2 pl-6 text-sm text-tinta-2">
                {e.activas.filter((s) => s.categoria === x.categoria).map((s) => s.nombre).join(', ')}
              </motion.p>
            )}
          </li>
        ))}
      </ul>
      <RepartoCuentas partes={porCuenta(e.activas.map((sub) => ({ sub, centimos: costeAnual(sub) })))} />
    </section>
  );
}

export function Estadisticas() {
  const subs = datos.usar((s) => s.suscripciones);
  const hoy = datos.usar((s) => s.hoy);
  const e = useMemo(() => estadisticas(subs, hoy), [subs, hoy]);
  const [base, setBase] = useState<'mes' | 'anio'>('mes');
  const entrada = useEntrada();

  if (e.activas.length === 0)
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="text-2xl font-bold tracking-[-0.025em]">Aquí verás en qué se va tu dinero</h1>
        <p className="mt-2 text-tinta-2">{subs.length ? 'Todas tus suscripciones están en pausa.' : 'Añade tu primera suscripción para ver el gasto mensual, el anual y la previsión de los próximos doce meses.'}</p>
        <button type="button" className="pulsa mt-6 min-h-[50px] rounded-2xl bg-tinta px-6 font-semibold text-papel" onClick={() => abrir({ tipo: subs.length ? 'gestion' : 'catalogo' })}>{subs.length ? 'Ver suscripciones' : 'Añadir suscripción'}</button>
      </div>
    );

  const mayor = e.masCaras[0]!.anual;
  const datosClave = [
    { t: 'Recurrente al mes', v: <Cifra centimos={e.mensualRecurrente} />, d: 'Solo pagos mensuales' },
    { t: 'Estimado al año', v: <Cifra centimos={e.anual} />, d: 'Mensuales y anuales' },
    { t: 'Activas', v: String(e.activas.length), d: e.pausadas ? `${e.pausadas} en pausa` : 'Ninguna en pausa' },
  ];
  return (
    <div className="grid grid-cols-1 gap-x-16 gap-y-11 lg:grid-cols-2">
      <section className="lg:col-span-2 lg:flex lg:items-end lg:justify-between lg:gap-16">
        <div>
          <h1 className="text-[1.0625rem] font-medium text-tinta-2">Gastas de media al mes</h1>
          <p className="-ml-[0.04em] text-[clamp(3.25rem,17vw,4.5rem)] leading-[1.06] font-bold tracking-[-0.05em]"><Cifra grande centimos={e.promedioMensual} /></p>
          <p className="mt-1.5 text-[0.9375rem] text-tinta-2">Con los pagos anuales repartidos entre doce meses</p>
        </div>
        <dl className="mt-5 grid border-y border-linea min-[430px]:grid-cols-3 lg:mt-0 lg:border-y-0">
          {datosClave.map((x) => (
            <div key={x.t} className="flex items-baseline justify-between gap-2 border-b border-linea py-3 last:border-0 min-[430px]:block min-[430px]:border-r min-[430px]:border-b-0 min-[430px]:px-3.5 min-[430px]:first:pl-0 lg:px-7">
              <dt className="text-sm text-tinta-2">{x.t}</dt>
              <dd className="text-right min-[430px]:text-left">
                <span className="block text-xl font-semibold tracking-[-0.025em]">{x.v}</span>
                <span className="block text-[0.8125rem] text-tinta-2">{x.d}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <Prevision datos={e.prevision} />

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[1.3125rem] font-bold tracking-[-0.022em]">Las más caras</h2>
          <div className="w-36"><Segmentos etiqueta="Mostrar importe" valor={base} alCambiar={setBase} opciones={[{ valor: 'mes', texto: 'Mes' }, { valor: 'anio', texto: 'Año' }]} /></div>
        </div>
        <ol className="mt-3">
          {e.masCaras.slice(0, 5).map(({ sub, anual }, i) => (
            <motion.li key={sub.id} {...entrada(i)}>
              <button type="button" className="flex min-h-[60px] w-full items-center gap-3.5 text-left active:opacity-60" onClick={() => abrir({ tipo: 'formulario', sub })}>
                <Logo icono={sub.icono} nombre={sub.nombre} color={sub.color} tam={38} />
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-3"><span className="truncate font-medium">{sub.nombre}</span><span className="font-semibold"><Cifra centimos={base === 'mes' ? Math.round(anual / 12) : anual} /></span></span>
                  <span className="mt-1.5 block h-1.5 rounded-full bg-relleno"><motion.span className="block h-full rounded-full bg-tinta" initial={{ width: 0 }} animate={{ width: `${(anual / mayor) * 100}%` }} transition={{ duration: 0.6, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }} /></span>
                </span>
              </button>
            </motion.li>
          ))}
        </ol>
      </section>

      <Reparto e={e} />
    </div>
  );
}
