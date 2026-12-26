import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Pause, Play, Trash2 } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { Boton, Segmentos } from '../componentes/basicos';
import { CUENTAS } from '../componentes/Cuenta';
import { Logo } from '../componentes/Logo';
import { PanelInferior } from '../componentes/PanelInferior';
import { CATALOGO, CATEGORIAS, COLORES, reconocer, servicio as buscar } from '../datos/catalogo';
import { SIMBOLOS } from '../datos/simbolos';
import { proximoDe } from '../dominio/cargos';
import { aTexto, IMPORTE_MAX, leerImporte } from '../dominio/dinero';
import { fechaLarga, MESES, relativo } from '../dominio/fechas';
import type { Categoria, Cuenta, Icono, Suscripcion } from '../dominio/tipos';
import { alternarPausa, eliminarConDeshacer } from '../estado/acciones';
import { datos, guardarSuscripcion } from '../estado/datos';
import { avisar, cerrar, volver, type Panel } from '../estado/ui';
import type { PropsPanel } from './Paneles';

function Grupo({ titulo, extra, children }: { titulo: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-2 flex w-full items-baseline justify-between text-[0.9375rem] font-semibold">{titulo}{extra && <span className="font-normal text-tinta-2">{extra}</span>}</legend>
      {children}
    </fieldset>
  );
}

type Props = PropsPanel & Omit<Extract<Panel, { tipo: 'formulario' }>, 'tipo'>;

export function PanelFormulario({ sub, servicio: idServicio, nombre: nombreInicial, dia: diaInicial, mes: mesInicial, alCerrar, alVolver }: Props) {
  const hoy = datos.usar((s) => s.hoy);
  const elegido = idServicio ? buscar(idServicio) : undefined;
  const [nombre, setNombre] = useState(sub?.nombre ?? elegido?.nombre ?? nombreInicial ?? '');
  const [importe, setImporte] = useState(sub ? aTexto(sub.centimos) : '');
  const [periodo, setPeriodo] = useState(sub?.periodo ?? 'mensual');
  const [dia, setDia] = useState(sub?.dia ?? diaInicial ?? hoy.d);
  const [mes, setMes] = useState(sub?.mes ?? mesInicial ?? hoy.m);
  const [primerAnio, setPrimerAnio] = useState(sub?.primerAnio);
  const [cuenta, setCuenta] = useState<Cuenta | ''>(sub?.cuenta ?? '');
  const [icono, setIcono] = useState<Icono>(sub?.icono ?? (elegido ? `marca:${elegido.id}` : 'inicial'));
  const [color, setColor] = useState(sub?.color ?? elegido?.color ?? COLORES[(nombreInicial ?? '').length % COLORES.length]!);
  const [categoria, setCategoria] = useState<Categoria>(sub?.categoria ?? elegido?.categoria ?? 'otros');
  /** En cuanto se elige el icono a mano, escribir el nombre deja de cambiarlo. */
  const [manual, setManual] = useState(!!sub);
  const [personalizar, setPersonalizar] = useState(false);
  const [errores, setErrores] = useState<{ nombre?: string; importe?: string }>({});
  const refNombre = useRef<HTMLInputElement>(null);
  const refImporte = useRef<HTMLInputElement>(null);

  const centimos = leerImporte(importe);
  const base: Suscripcion = {
    id: sub?.id ?? '', nombre: nombre.trim(), centimos: centimos ?? 0, dia, periodo, mes: periodo === 'anual' ? mes : null,
    icono, color, categoria, pausada: sub?.pausada ?? false, creada: sub?.creada ?? 0, ...(cuenta && { cuenta }),
  };
  /** Año en que tocaría sin saltarse ninguno: se ofrece ese y el siguiente. */
  const anioNatural = proximoDe(base, hoy).a;
  const salta = periodo === 'anual' && primerAnio !== undefined && primerAnio > anioNatural;
  const borrador: Suscripcion = salta ? { ...base, primerAnio } : base;
  const proximo = proximoDe(borrador, hoy);
  const anios = [...new Set([anioNatural, anioNatural + 1, ...(salta ? [primerAnio] : [])])];

  const escribirNombre = (t: string) => {
    setNombre(t);
    if (errores.nombre) setErrores((e) => ({ ...(e.importe && { importe: e.importe }) }));
    if (manual) return;
    const s = reconocer(t);
    if (s) {
      setIcono(`marca:${s.id}`); setColor(s.color); setCategoria(s.categoria);
    } else if (icono.startsWith('marca:')) {
      setIcono('inicial'); setColor(COLORES[t.length % COLORES.length]!); setCategoria('otros');
    }
  };
  const ponerIcono = (i: Icono, c?: string) => { setIcono(i); setManual(true); if (c) setColor(c); };

  const guardar = () => {
    const e: typeof errores = {};
    if (!nombre.trim()) e.nombre = 'Escribe un nombre';
    if (centimos === null || centimos === 0) e.importe = importe.trim() ? 'Escribe un importe válido, como 13,99' : 'Escribe el importe';
    else if (centimos > IMPORTE_MAX) e.importe = 'El máximo es 99.999,99 €';
    setErrores(e);
    if (e.nombre) return refNombre.current?.focus();
    if (e.importe) return refImporte.current?.focus();
    void guardarSuscripcion({ ...borrador, id: sub?.id ?? crypto.randomUUID(), creada: sub?.creada ?? Date.now() });
    avisar(sub ? 'Cambios guardados' : `${borrador.nombre} añadida · ${relativo(hoy, proximo).toLowerCase()}`);
    if (sub && alVolver) volver();
    else cerrar();
  };

  const casilla = (activa: boolean) => `pulsa grid min-h-10 place-items-center rounded-xl font-medium ${activa ? 'bg-tinta text-papel' : 'hover:bg-relleno'}`;
  const marcas = [...new Set([reconocer(nombre)?.id, icono.startsWith('marca:') ? icono.slice(6) : undefined, ...CATALOGO.map((s) => s.id)])].filter((x) => x !== undefined);

  return (
    <PanelInferior
      alCerrar={alCerrar}
      alVolver={alVolver}
      titulo={sub ? 'Editar suscripción' : 'Nueva suscripción'}
      pie={<Boton className="w-full" onClick={guardar}>{sub ? 'Guardar cambios' : 'Añadir suscripción'}</Boton>}
    >
      <form noValidate onSubmit={(e) => { e.preventDefault(); guardar(); }}>
        <div className="flex flex-col items-center">
          <motion.div key={icono} initial={{ scale: 0.8, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 22 }}>
            <Logo icono={icono} nombre={nombre} color={color} tam={72} />
          </motion.div>
          <input
            ref={refNombre} value={nombre} maxLength={60} placeholder="Nombre del servicio" aria-label="Nombre del servicio" autoComplete="off" autoCapitalize="words" enterKeyHint="next"
            aria-invalid={!!errores.nombre} aria-describedby={errores.nombre ? 'error-nombre' : undefined}
            {...(!sub && !elegido && !nombreInicial && { 'data-foco': '' })}
            className="mt-3 h-11 w-full rounded-xl bg-transparent text-center text-xl font-semibold tracking-[-0.02em] outline-none placeholder:text-tinta-2/70 focus:bg-relleno"
            onChange={(e) => escribirNombre(e.target.value)}
          />
          {errores.nombre && <p id="error-nombre" role="alert" className="text-sm font-medium text-acento-tinta">{errores.nombre}</p>}
          <label className="mt-1 flex w-full items-baseline justify-center gap-1.5 text-[3.25rem] leading-tight font-bold tracking-[-0.045em]">
            <span className="sr-only">Importe en euros</span>
            <input
              ref={refImporte} value={importe} inputMode="decimal" placeholder="0,00" autoComplete="off" enterKeyHint="done"
              aria-invalid={!!errores.importe} aria-describedby={errores.importe ? 'error-importe' : undefined}
              {...(!sub && (elegido || nombreInicial) && { 'data-foco': '' })}
              className="max-w-[72%] min-w-[2ch] bg-transparent text-right text-[1em] caret-acento outline-none placeholder:text-tinta-2/45"
              style={{ width: `${Math.max(importe.length, 4) * 0.58 + 0.15}em` }}
              onChange={(e) => {
                const t = e.target.value.replace(/[^\d.,]/g, '').slice(0, 9);
                setImporte(t);
                if (errores.importe) setErrores((x) => ({ ...(x.nombre && { nombre: x.nombre }) }));
              }}
            />
            <span aria-hidden className="text-[0.62em] text-tinta-2">€</span>
          </label>
          {errores.importe && <p id="error-importe" role="alert" className="text-sm font-medium text-acento-tinta">{errores.importe}</p>}
        </div>

        <div className="mt-4">
          <Segmentos etiqueta="Periodicidad" valor={periodo} alCambiar={setPeriodo} opciones={[{ valor: 'mensual', texto: 'Cada mes' }, { valor: 'anual', texto: 'Cada año' }]} />
        </div>

        {periodo === 'anual' && (
          <Grupo titulo="Mes de renovación">
            <div className="grid grid-cols-6 gap-1">
              {MESES.map((n, i) => (
                <button key={n} type="button" aria-label={n} aria-pressed={mes === i + 1} className={`${casilla(mes === i + 1)} text-[0.9375rem]`} onClick={() => setMes(i + 1)}>{n.slice(0, 3)}</button>
              ))}
            </div>
          </Grupo>
        )}

        <Grupo titulo="Día de renovación">
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
              <button key={d} type="button" aria-label={`Día ${d}`} aria-pressed={dia === d} className={`${casilla(dia === d)} cifras`} onClick={() => setDia(d)}>{d}</button>
            ))}
          </div>
          <p className="mt-2 text-sm text-tinta-2" aria-live="polite">
            Próximo cargo: {fechaLarga(proximo)}{proximo.a !== hoy.a && ` de ${proximo.a}`}.
            {dia > 28 && (periodo === 'mensual' || mes === 2) && ` Si el mes no tiene día ${dia}, contará el último.`}
          </p>
        </Grupo>

        {periodo === 'anual' && (
          <Grupo titulo="Próximo cobro">
            <Segmentos etiqueta="Año del próximo cobro" valor={String(proximo.a)} alCambiar={(a) => setPrimerAnio(Number(a))} opciones={anios.map((a) => ({ valor: String(a), texto: String(a) }))} />
          </Grupo>
        )}

        <Grupo titulo="Se cobra en la cuenta">
          <Segmentos etiqueta="Cuenta en la que se cobra" valor={cuenta} alCambiar={setCuenta} opciones={[{ valor: 'personal', texto: CUENTAS.personal }, { valor: 'comun', texto: CUENTAS.comun }, { valor: '', texto: 'Sin indicar' }]} />
        </Grupo>

        <button type="button" aria-expanded={personalizar} className="mt-4 flex min-h-12 w-full items-center justify-between border-t border-linea pt-2 text-[0.9375rem] font-semibold" onClick={() => setPersonalizar(!personalizar)}>
          Icono, color y categoría
          <ChevronDown size={19} className={`text-tinta-2 transition-transform ${personalizar ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence initial={false}>
          {personalizar && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="-mx-5 overflow-hidden px-5">
              <p className="mb-2 text-sm text-tinta-2">Icono</p>
              <div className="carril -mx-5 grid auto-cols-max grid-flow-col grid-rows-2 gap-2 overflow-x-auto px-5 py-1">
                {(['inicial', ...Object.keys(SIMBOLOS).map((k) => `simbolo:${k}`), ...marcas.map((k) => `marca:${k}`)] as Icono[]).map((ic) => {
                  const s = ic.startsWith('marca:') ? buscar(ic.slice(6)) : undefined;
                  return (
                    <button
                      key={ic} type="button" aria-pressed={icono === ic}
                      aria-label={ic === 'inicial' ? 'Inicial del nombre' : (s?.nombre ?? SIMBOLOS[ic.slice(8)]!.nombre)}
                      className="pulsa rounded-[15px] p-[3px]"
                      style={{ boxShadow: icono === ic ? '0 0 0 2.5px var(--tinta)' : 'none' }}
                      onClick={() => ponerIcono(ic, s?.color)}
                    >
                      <Logo icono={ic} nombre={nombre || '?'} color={color} tam={42} />
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 mb-2 text-sm text-tinta-2">Color identificativo</p>
              <div className="flex flex-wrap gap-1">
                {[...new Set([color, ...COLORES])].map((c) => (
                  <button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={color === c} className="pulsa grid size-11 place-items-center" onClick={() => { setColor(c); setManual(true); }}>
                    <span className="grid size-8 place-items-center rounded-full text-white" style={{ background: c, boxShadow: color === c ? '0 0 0 2px var(--papel-2), 0 0 0 4px var(--tinta)' : 'none' }}>
                      {color === c && <Check size={16} strokeWidth={3} />}
                    </span>
                  </button>
                ))}
                <label className="pulsa relative grid size-11 cursor-pointer place-items-center" title="Otro color">
                  <span className="size-8 rounded-full" style={{ background: 'conic-gradient(#c2402b,#c9a02c,#4f7d3a,#2c6fa8,#7a4fa3,#c2402b)' }} />
                  <input type="color" value={color} aria-label="Elegir otro color" className="absolute inset-0 size-full cursor-pointer opacity-0" onChange={(e) => { setColor(e.target.value); setManual(true); }} />
                </label>
              </div>
              <p className="mt-4 mb-2 text-sm text-tinta-2">Categoría, para las estadísticas</p>
              <div className="flex flex-wrap gap-1.5 pb-1">
                {(Object.entries(CATEGORIAS) as [Categoria, string][]).map(([k, t]) => (
                  <button key={k} type="button" aria-pressed={categoria === k} className={`pulsa min-h-10 rounded-full px-3.5 text-[0.9375rem] font-medium ${categoria === k ? 'bg-tinta text-papel' : 'bg-relleno'}`} onClick={() => setCategoria(k)}>{t}</button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {sub && (
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Boton tono="suave" onClick={() => { cerrar(); alternarPausa(sub); }}>{sub.pausada ? <><Play size={17} /> Reactivar</> : <><Pause size={17} /> Pausar</>}</Boton>
            <Boton tono="peligro" onClick={() => { cerrar(); eliminarConDeshacer(sub); }}><Trash2 size={17} /> Eliminar</Boton>
          </div>
        )}
        <button type="submit" hidden />
      </form>
    </PanelInferior>
  );
}
