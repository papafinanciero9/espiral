import type { Fecha } from './tipos';

export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
] as const;
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'] as const;
export const DIAS_CORTOS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;

/** Un mes se identifica con un entero correlativo: los cambios de año salen solos. */
export const ANIO_MIN = 2000;
export const ANIO_MAX = 2100;
export const indiceMes = (a: number, m: number) => a * 12 + (m - 1);
export const deIndice = (i: number) => ({ a: Math.floor(i / 12), m: (i % 12) + 1 });
export const limitarMes = (i: number) =>
  Math.min(indiceMes(ANIO_MAX, 12), Math.max(indiceMes(ANIO_MIN, 1), i));

export const esBisiesto = (a: number) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
export const diasDelMes = (a: number, m: number) =>
  m === 2 ? (esBisiesto(a) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;

const aUTC = (f: Fecha) => Date.UTC(f.a, f.m - 1, f.d);
export const diasEntre = (desde: Fecha, hasta: Fecha) => Math.round((aUTC(hasta) - aUTC(desde)) / 86_400_000);
export const sumarDias = (f: Fecha, n: number): Fecha => {
  const x = new Date(aUTC(f) + n * 86_400_000);
  return { a: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
};
export const mismaFecha = (x: Fecha, y: Fecha) => x.a === y.a && x.m === y.m && x.d === y.d;

/** 0 = lunes … 6 = domingo */
export const diaSemana = (f: Fecha) => (new Date(aUTC(f)).getUTCDay() + 6) % 7;

export const fechaDeHoy = (ahora = new Date()): Fecha => ({
  a: ahora.getFullYear(),
  m: ahora.getMonth() + 1,
  d: ahora.getDate(),
});

export const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const nombreMes = (i: number) => MESES[i % 12]!;
export const diaYMes = (f: Fecha) => `${f.d} de ${MESES[f.m - 1]}`;
export const fechaLarga = (f: Fecha) => `${DIAS[diaSemana(f)]}, ${diaYMes(f)}`;
export const diaMesCorto = (f: Fecha) => `${f.d} ${MESES[f.m - 1]!.slice(0, 3)}`;

export function relativo(hoy: Fecha, f: Fecha): string {
  const n = diasEntre(hoy, f);
  if (n === 0) return 'Hoy';
  if (n === 1) return 'Mañana';
  if (n === -1) return 'Ayer';
  const abs = Math.abs(n);
  const pre = n > 0 ? 'En' : 'Hace';
  if (abs <= 45) return `${pre} ${abs} días`;
  const meses = Math.round(abs / 30.44);
  if (meses < 12) return `${pre} ${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  const anios = Math.round(abs / 365.25);
  return `${pre} ${anios} ${anios === 1 ? 'año' : 'años'}`;
}
