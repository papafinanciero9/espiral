import { memo, useMemo, type KeyboardEvent } from 'react';
import { cargosDelMes, porDia, totalDe } from '../dominio/cargos';
import { euros } from '../dominio/dinero';
import { deIndice, DIAS, DIAS_CORTOS, diasDelMes, diasEntre, diaSemana, fechaLarga, mayuscula, nombreMes } from '../dominio/fechas';
import type { Cargo, Fecha, Suscripcion } from '../dominio/tipos';
import { ChevronDown } from 'lucide-react';
import { Logo } from './Logo';

function Iconos({ cargos, ancho, justo }: { cargos: Cargo[]; ancho: boolean; justo: boolean }) {
  const huecos = ancho ? 3 : 2;
  const vistos = cargos.length > huecos ? cargos.slice(0, huecos - 1) : cargos;
  const resto = cargos.length - vistos.length;
  const solo = cargos.length === 1;
  const tam = ancho ? (solo ? 34 : 26) : solo ? (justo ? 20 : 'min(27px, 7vw)') : justo ? 17 : 'min(19px, 5.4vw)';
  return (
    <span className={`iconos flex items-center justify-center gap-[3px] pt-[3px] ${ancho ? 'mt-1.5' : 'my-auto'}`}>
      {vistos.map((c) => (
        <Logo key={c.sub.id} icono={c.sub.icono} nombre={c.sub.nombre} color={c.sub.color} tam={tam} />
      ))}
      {resto > 0 && (
        <span
          className="grid place-items-center bg-relleno-2 font-semibold leading-none"
          style={{ width: tam, height: tam, borderRadius: `calc(${typeof tam === 'number' ? `${tam}px` : tam} * 0.27)`, fontSize: ancho ? 11 : 10 }}
        >
          +{resto}
        </span>
      )}
    </span>
  );
}

interface Props {
  indice: number;
  subs: Suscripcion[];
  hoy: Fecha;
  ancho: boolean;
  alPulsar: (f: Fecha) => void;
}

/** Una página del calendario. Solo pinta un mes: el paso de página lo lleva Calendario. */
export const Hoja = memo(function Hoja({ indice, subs, hoy, ancho, alPulsar }: Props) {
  const { a, m } = deIndice(indice);
  const dias = useMemo(() => porDia(cargosDelMes(subs, indice)), [subs, indice]);
  const total = diasDelMes(a, m);
  const inicio = diaSemana({ a, m, d: 1 });
  const filas = Math.ceil((inicio + total) / 7);
  /** Los meses de seis semanas en móvil van más apretados: número e iconos se reducen para no tocarse. */
  const justo = !ancho && filas === 6;
  const contieneHoy = hoy.a === a && hoy.m === m;

  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = Number((e.target as HTMLElement).dataset.dia);
    const paso = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!d || !paso) return;
    e.preventDefault();
    e.currentTarget.querySelector<HTMLElement>(`[data-dia="${Math.min(total, Math.max(1, d + paso))}"]`)?.focus();
  };

  return (
    <>
      <div className="agujeros" />
      <div className="flex h-full flex-col px-[10px] pt-[34px] pb-3 lg:px-5 lg:pb-5">
        <div className="flex h-11 shrink-0 items-center justify-center gap-[0.35em] text-[1.375rem] tracking-[-0.025em] lg:h-14 lg:text-[1.75rem]" aria-hidden>
          <span className="font-bold">{mayuscula(nombreMes(indice))}</span>
          <span className="font-light text-tinta-2">{a}</span>
          <ChevronDown size={ancho ? 19 : 16} strokeWidth={2.4} className="-mr-[1em] translate-y-px text-tinta-2" />
        </div>
        <div className="grid h-7 shrink-0 grid-cols-7 items-center text-center text-xs font-semibold text-tinta-2" aria-hidden>
          {DIAS_CORTOS.map((d, i) => (
            <span key={d} className={i === 6 ? 'text-acento-tinta' : ''}>{ancho ? mayuscula(DIAS[i]!.slice(0, 3)) : d}</span>
          ))}
        </div>
        <div
          role="group"
          aria-label={`${mayuscula(nombreMes(indice))} de ${a}`}
          className="grid min-h-0 flex-1 grid-cols-7"
          style={{ gridTemplateRows: `repeat(${filas}, minmax(0, 1fr))` }}
          onKeyDown={teclas}
        >
          {Array.from({ length: total }, (_, i) => {
            const f = { a, m, d: i + 1 };
            const cargos = dias.get(f.d) ?? [];
            const dif = diasEntre(hoy, f);
            const col = (inicio + i) % 7;
            const clase = `dia ${justo ? 'justo' : ''} ${dif === 0 ? 'hoy' : dif < 0 ? 'pasado' : ''} ${col === 6 ? 'festivo' : ''}`;
            const lectura = `${mayuscula(fechaLarga(f))}${dif === 0 ? ', hoy' : ''}. ${
              cargos.length ? `${cargos.map((c) => c.sub.nombre).join(', ')}: ${euros(totalDe(cargos))}` : 'Sin cargos'
            }`;
            return (
              <button
                key={f.d}
                type="button"
                data-dia={f.d}
                tabIndex={f.d === (contieneHoy ? hoy.d : 1) ? 0 : -1}
                className={clase}
                style={i === 0 ? { gridColumnStart: inicio + 1 } : undefined}
                aria-label={lectura}
                aria-haspopup="dialog"
                aria-current={dif === 0 ? 'date' : undefined}
                onClick={() => alPulsar(f)}
              >
                <span className="numero">{f.d}</span>
                {i > 0 && col === 0 && <span aria-hidden className="semana" />}
                {cargos.length > 0 && <Iconos cargos={cargos} ancho={ancho} justo={justo} />}
                {ancho && cargos.length > 0 && <span className="cifras mt-1.5 text-xs text-tinta-2">{euros(totalDe(cargos))}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="penumbra" />
    </>
  );
});
