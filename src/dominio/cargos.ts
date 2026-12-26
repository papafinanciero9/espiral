import { deIndice, diasDelMes, diasEntre, indiceMes } from './fechas';
import { sumar } from './dinero';
import type { Cargo, Categoria, Cuenta, Fecha, Suscripcion } from './tipos';

/** Día real de cobro: si el mes es más corto, el último disponible. */
export const diaDeCobro = (dia: number, a: number, m: number) => Math.min(dia, diasDelMes(a, m));

export function cargosDelMes(subs: readonly Suscripcion[], indice: number): Cargo[] {
  const { a, m } = deIndice(indice);
  return subs
    .filter((s) => !s.pausada && (s.periodo === 'mensual' || (s.mes === m && a >= (s.primerAnio ?? 0))))
    .map((sub) => ({ sub, fecha: { a, m, d: diaDeCobro(sub.dia, a, m) } }))
    .sort(
      (x, y) =>
        x.fecha.d - y.fecha.d || y.sub.centimos - x.sub.centimos || x.sub.nombre.localeCompare(y.sub.nombre, 'es'),
    );
}

export const totalDe = (cargos: readonly Cargo[]) => sumar(cargos.map((c) => c.sub.centimos));

export function porDia(cargos: readonly Cargo[]): Map<number, Cargo[]> {
  const mapa = new Map<number, Cargo[]>();
  for (const c of cargos) {
    const lista = mapa.get(c.fecha.d);
    if (lista) lista.push(c);
    else mapa.set(c.fecha.d, [c]);
  }
  return mapa;
}

export interface ResumenMes {
  tiempo: 'pasado' | 'actual' | 'futuro';
  cargos: Cargo[];
  /** En el mes actual, los de hoy en adelante. En los futuros, todos. En los pasados, ninguno. */
  pendientes: Cargo[];
  total: number;
  pendiente: number;
}

export function resumenMes(subs: readonly Suscripcion[], indice: number, hoy: Fecha): ResumenMes {
  const actual = indiceMes(hoy.a, hoy.m);
  const cargos = cargosDelMes(subs, indice);
  const tiempo = indice < actual ? 'pasado' : indice > actual ? 'futuro' : 'actual';
  const pendientes =
    tiempo === 'pasado' ? [] : tiempo === 'futuro' ? cargos : cargos.filter((c) => diasEntre(hoy, c.fecha) >= 0);
  return { tiempo, cargos, pendientes, total: totalDe(cargos), pendiente: totalDe(pendientes) };
}

/** Próximos `n` cargos desde hoy (incluido), cruzando meses y años. */
export function proximosCargos(subs: readonly Suscripcion[], hoy: Fecha, n: number): Cargo[] {
  const salida: Cargo[] = [];
  const base = indiceMes(hoy.a, hoy.m);
  const ultimo = Math.max(hoy.a, ...subs.filter((s) => !s.pausada).map((s) => s.primerAnio ?? 0));
  const tope = 12 + (ultimo - hoy.a) * 12;
  for (let i = 0; i <= tope && salida.length < n; i++) {
    salida.push(...cargosDelMes(subs, base + i).filter((c) => diasEntre(hoy, c.fecha) >= 0));
  }
  return salida.slice(0, n);
}

export function proximoDe(sub: Suscripcion, hoy: Fecha): Fecha {
  return proximosCargos([{ ...sub, pausada: false }], hoy, 1)[0]!.fecha;
}

export const costeAnual = (s: Suscripcion) => (s.periodo === 'anual' ? s.centimos : s.centimos * 12);

/** Reparto por cuenta, solo con las que tienen algo; las que no la indican van al final. */
export function porCuenta(partes: readonly { sub: Suscripcion; centimos: number }[]): { cuenta: Cuenta | undefined; centimos: number }[] {
  return (['personal', 'comun', undefined] as const)
    .map((cuenta) => ({ cuenta, centimos: sumar(partes.filter((p) => p.sub.cuenta === cuenta).map((p) => p.centimos)) }))
    .filter((x) => x.centimos > 0);
}

export interface Estadisticas {
  activas: Suscripcion[];
  pausadas: number;
  mensualRecurrente: number;
  anual: number;
  /** Incluye la parte proporcional de los pagos anuales. */
  promedioMensual: number;
  masCaras: { sub: Suscripcion; anual: number }[];
  porCategoria: { categoria: Categoria; anual: number; numero: number }[];
  prevision: { indice: number; mensual: number; anual: number; total: number; cargos: Cargo[] }[];
}

export function estadisticas(subs: readonly Suscripcion[], hoy: Fecha): Estadisticas {
  const activas = subs.filter((s) => !s.pausada);
  const anual = sumar(activas.map(costeAnual));
  const cat = new Map<Categoria, { anual: number; numero: number }>();
  for (const s of activas) {
    const x = cat.get(s.categoria) ?? { anual: 0, numero: 0 };
    cat.set(s.categoria, { anual: x.anual + costeAnual(s), numero: x.numero + 1 });
  }
  const base = indiceMes(hoy.a, hoy.m);
  return {
    activas,
    pausadas: subs.length - activas.length,
    mensualRecurrente: sumar(activas.filter((s) => s.periodo === 'mensual').map((s) => s.centimos)),
    anual,
    promedioMensual: Math.round(anual / 12),
    masCaras: activas
      .map((sub) => ({ sub, anual: costeAnual(sub) }))
      .sort((x, y) => y.anual - x.anual || x.sub.nombre.localeCompare(y.sub.nombre, 'es')),
    porCategoria: [...cat].map(([categoria, v]) => ({ categoria, ...v })).sort((x, y) => y.anual - x.anual),
    prevision: Array.from({ length: 12 }, (_, i) => {
      const cargos = cargosDelMes(activas, base + i);
      const m = totalDe(cargos.filter((c) => c.sub.periodo === 'mensual'));
      const total = totalDe(cargos);
      return { indice: base + i, mensual: m, anual: total - m, total, cargos };
    }),
  };
}
