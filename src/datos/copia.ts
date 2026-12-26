import { IMPORTE_MAX } from '../dominio/dinero';
import { ANIO_MAX, ANIO_MIN } from '../dominio/fechas';
import type { Categoria, Icono, Suscripcion } from '../dominio/tipos';
import { CATEGORIAS } from './catalogo';
import { esSimbolo } from './simbolos';

export const crearCopia = (subs: readonly Suscripcion[], ahora = new Date()) =>
  JSON.stringify({ app: 'espiral', version: 1, exportada: ahora.toISOString(), suscripciones: subs }, null, 2);

export class ErrorCopia extends Error {}

const entero = (x: unknown, min: number, max: number): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max;

/** Valida una suscripción de origen no fiable; devuelve `null` si le falta algo esencial. */
export function sanear(x: unknown): Suscripcion | null {
  if (typeof x !== 'object' || x === null) return null;
  const o = x as Record<string, unknown>;
  const nombre = typeof o.nombre === 'string' ? o.nombre.trim().slice(0, 60) : '';
  if (!nombre || !entero(o.centimos, 1, IMPORTE_MAX) || !entero(o.dia, 1, 31)) return null;
  if (o.periodo !== 'mensual' && o.periodo !== 'anual') return null;
  if (o.periodo === 'anual' && !entero(o.mes, 1, 12)) return null;
  const ic = typeof o.icono === 'string' ? o.icono : '';
  // Una marca que esta versión aún no conoce se conserva: se verá su inicial hasta que la app se actualice.
  const iconoValido = /^marca:[a-z0-9]{1,40}$/.test(ic) || (ic.startsWith('simbolo:') && esSimbolo(ic.slice(8)));
  return {
    id: typeof o.id === 'string' && o.id && o.id.length <= 80 ? o.id : crypto.randomUUID(),
    nombre,
    centimos: o.centimos,
    dia: o.dia,
    periodo: o.periodo,
    mes: o.periodo === 'anual' ? (o.mes as number) : null,
    ...(o.periodo === 'anual' && entero(o.primerAnio, ANIO_MIN, ANIO_MAX) && { primerAnio: o.primerAnio }),
    ...((o.cuenta === 'personal' || o.cuenta === 'comun') && { cuenta: o.cuenta }),
    icono: iconoValido ? (ic as Icono) : 'inicial',
    color: typeof o.color === 'string' && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#5B5650',
    categoria: typeof o.categoria === 'string' && Object.hasOwn(CATEGORIAS, o.categoria) ? (o.categoria as Categoria) : 'otros',
    pausada: o.pausada === true,
    creada: typeof o.creada === 'number' && Number.isFinite(o.creada) ? o.creada : Date.now(),
  };
}

export function leerCopia(texto: string): Suscripcion[] {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new ErrorCopia('El archivo no es una copia de Suscripciones: no se puede leer su contenido.');
  }
  const o = datos as Record<string, unknown> | null;
  if (typeof o !== 'object' || o === null || o.app !== 'espiral' || !Array.isArray(o.suscripciones))
    throw new ErrorCopia('Este archivo no es una copia de seguridad de Suscripciones.');
  if (o.version !== 1) throw new ErrorCopia('La copia se hizo con una versión más reciente de la app.');
  const subs = o.suscripciones.map(sanear);
  const malas = subs.filter((s) => s === null).length;
  if (malas > 0)
    throw new ErrorCopia(`La copia está dañada: ${malas === 1 ? 'una suscripción no es válida' : `${malas} suscripciones no son válidas`}. No se ha cambiado nada.`);
  return [...new Map((subs as Suscripcion[]).map((s) => [s.id, s])).values()];
}
