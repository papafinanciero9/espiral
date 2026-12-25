import { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { proximosCargos, cargosDelMes, porDia, resumenMes } from '../dominio/cargos';
import { euros, partes } from '../dominio/dinero';
import { DIAS_CORTOS, diaMesCorto, diasDelMes, diaSemana, indiceMes, mayuscula, nombreMes, relativo } from '../dominio/fechas';
import type { Cargo, DisenoWidget, Fecha, Suscripcion, TamanoWidget } from '../dominio/tipos';
import { Logo } from './Logo';
import './widget.css';

export const TAMANOS: Record<TamanoWidget, { nombre: string; medida: string; ancho: number }> = {
  pequeno: { nombre: 'Pequeño', medida: '2×2', ancho: 170 },
  mediano: { nombre: 'Mediano', medida: '4×2', ancho: 364 },
  grande: { nombre: 'Grande', medida: '4×4', ancho: 364 },
};

interface Props {
  tamano: TamanoWidget;
  diseno: DisenoWidget;
  modo: 'claro' | 'oscuro';
  subs: Suscripcion[];
  hoy: Fecha;
}

const cuando = (hoy: Fecha, f: Fecha) => {
  const r = relativo(hoy, f);
  return r === 'Hoy' || r === 'Mañana' ? r : diaMesCorto(f);
};

function Importe({ centimos, tam }: { centimos: number; tam: number }) {
  const p = partes(centimos);
  // Cifras de cuatro dígitos o más: se reduce el cuerpo, nunca se corta.
  return (
    <p className="w-importe" style={{ fontSize: `${p.entero.length > 3 ? tam * 0.78 : tam}em` }}>{p.entero}<span>,{p.decimal}&nbsp;€</span></p>
  );
}
function Fila({ c, hoy }: { c: Cargo; hoy: Fecha }) {
  return (
    <li>
      <Logo icono={c.sub.icono} nombre={c.sub.nombre} color={c.sub.color} tam="2.9em" />
      <span className="w-nombre"><b>{c.sub.nombre}</b><small>{cuando(hoy, c.fecha)}</small></span>
      <b className="w-precio">{euros(c.sub.centimos)}</b>
    </li>
  );
}
function Mini({ subs, hoy }: { subs: Suscripcion[]; hoy: Fecha }) {
  const dias = useMemo(() => porDia(cargosDelMes(subs, indiceMes(hoy.a, hoy.m))), [subs, hoy]);
  const inicio = diaSemana({ ...hoy, d: 1 });
  return (
    <div className="w-mini">
      {DIAS_CORTOS.map((d) => <i key={d}>{d}</i>)}
      {Array.from({ length: diasDelMes(hoy.a, hoy.m) }, (_, i) => (
        <span key={i} style={i === 0 ? { gridColumnStart: inicio + 1 } : undefined} className={i + 1 === hoy.d ? 'es-hoy' : i + 1 < hoy.d ? 'es-pasado' : ''}>
          <em>{i + 1}</em>
          <u>{(dias.get(i + 1) ?? []).slice(0, 3).map((c) => <s key={c.sub.id} style={{ background: c.sub.color }} />)}</u>
        </span>
      ))}
    </div>
  );
}

/** Mide en `em` relativos a su propio ancho: se ve idéntico a cualquier escala. */
export function Widget({ tamano, diseno, modo, subs, hoy }: Props) {
  const quieto = useReducedMotion();
  const indice = indiceMes(hoy.a, hoy.m);
  const r = useMemo(() => resumenMes(subs, indice, hoy), [subs, indice, hoy]);
  const prox = useMemo(() => proximosCargos(subs, hoy, 3), [subs, hoy]);
  const primero = prox[0];
  const vacio = <p className="w-vacio">Añade una suscripción y verás aquí tus próximos cargos.</p>;
  return (
    <div className={`w-marco w-${tamano} ${quieto ? '' : 'w-anima'}`} data-modo={modo} data-diseno={diseno}>
      <div className="w-hoja">
        {diseno === 'papel' && <div className="w-espiral" />}
        <div className="w-cuerpo">
          {tamano === 'pequeno' && (
            <>
              <div><p className="w-titulo">Queda este mes</p><Importe centimos={r.pendiente} tam={3.1} /></div>
              {primero ? (
                <div className="w-prox">
                  <Logo icono={primero.sub.icono} nombre={primero.sub.nombre} color={primero.sub.color} tam="3.2em" />
                  <span className="w-nombre"><b>{primero.sub.nombre}</b><small>{cuando(hoy, primero.fecha)} · {euros(primero.sub.centimos)}</small></span>
                </div>
              ) : vacio}
            </>
          )}
          {tamano === 'mediano' && (
            <>
              <div className="w-lado">
                <div><p className="w-titulo">Queda este mes</p><Importe centimos={r.pendiente} tam={3.1} /></div>
                <p className="w-pie"><b>{r.pendientes.length}</b> {r.pendientes.length === 1 ? 'cargo pendiente' : 'cargos pendientes'} en {nombreMes(indice)}</p>
              </div>
              {primero ? <ul className="w-lista">{prox.map((c) => <Fila key={c.sub.id + c.fecha.m} c={c} hoy={hoy} />)}</ul> : vacio}
            </>
          )}
          {tamano === 'grande' && (
            <>
              <div className="w-cab">
                <div><p className="w-titulo">Queda este mes</p><Importe centimos={r.pendiente} tam={3.3} /></div>
                <p className="w-mes">{mayuscula(nombreMes(indice))}</p>
              </div>
              <Mini subs={subs} hoy={hoy} />
              {primero ? <ul className="w-lista">{prox.map((c) => <Fila key={c.sub.id + c.fecha.m} c={c} hoy={hoy} />)}</ul> : vacio}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
