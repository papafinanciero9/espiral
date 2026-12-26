import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { cargosDelMes, diaDeCobro, estadisticas, porCuenta, proximoDe, proximosCargos, resumenMes } from '../src/dominio/cargos';
import { aTexto, euros, leerImporte, partes } from '../src/dominio/dinero';
import { diasDelMes, diaSemana, diasEntre, indiceMes, relativo, sumarDias } from '../src/dominio/fechas';
import { crearInstantanea } from '../src/dominio/instantanea';
import type { Suscripcion } from '../src/dominio/tipos';
import { guardarTodo, leerTodo } from '../src/datos/bd';
import { buscarServicios, CATALOGO, reconocer } from '../src/datos/catalogo';
import { crearCopia, ErrorCopia, leerCopia } from '../src/datos/copia';
import { crearDemo } from '../src/datos/demo';
import { AJUSTES_INICIALES } from '../src/estado/datos';

let n = 0;
const sub = (p: Partial<Suscripcion> = {}): Suscripcion => ({
  id: `s${n++}`, nombre: 'X', centimos: 1000, dia: 10, periodo: 'mensual', mes: null,
  icono: 'inicial', color: '#000000', categoria: 'otros', pausada: false, creada: n, ...p,
});
const sinEspacios = (t: string) => t.replace(/\u00a0/g, ' ');

describe('fechas', () => {
  it('duración de los meses y bisiestos', () => {
    expect([2024, 2025, 2000, 2100].map((a) => diasDelMes(a, 2))).toEqual([29, 28, 29, 28]);
    for (let a = 2000; a <= 2100; a++)
      for (let m = 1; m <= 12; m++) expect(diasDelMes(a, m)).toBe(new Date(a, m, 0).getDate());
  });
  it('la semana empieza en lunes', () => {
    expect(diaSemana({ a: 2026, m: 12, d: 28 })).toBe(0);
    expect(diaSemana({ a: 2026, m: 12, d: 27 })).toBe(6);
  });
  it('cruza años y cambios de hora sin perder días', () => {
    expect(sumarDias({ a: 2026, m: 12, d: 31 }, 1)).toEqual({ a: 2027, m: 1, d: 1 });
    expect(diasEntre({ a: 2026, m: 3, d: 28 }, { a: 2026, m: 3, d: 30 })).toBe(2);
    expect(diasEntre({ a: 2026, m: 10, d: 24 }, { a: 2026, m: 10, d: 26 })).toBe(2);
  });
  it('tiempo relativo', () => {
    const hoy = { a: 2026, m: 12, d: 25 };
    expect([0, 1, 3, -1, 60, 400].map((d) => relativo(hoy, sumarDias(hoy, d)))).toEqual(['Hoy', 'Mañana', 'En 3 días', 'Ayer', 'En 2 meses', 'En 1 año']);
  });
});

describe('dinero', () => {
  it('formato europeo', () => {
    expect(sinEspacios(euros(12784))).toBe('127,84 €');
    expect(sinEspacios(euros(123450))).toBe('1.234,50 €');
    expect(partes(123405)).toEqual({ entero: '1.234', decimal: '05' });
  });
  it('lee importes sin errores de coma flotante', () => {
    const casos: [string, number | null][] = [
      ['13,99', 1399], ['13.99', 1399], ['1.234,5', 123450], ['1.234', 123400], ['12 €', 1200], [',5', 50], ['0,07', 7],
      ['13,', 1300], ['', null], ['abc', null], ['1,2,3', null], ['13,999', null], ['-5', null], ['12.34,5', null],
    ];
    for (const [t, v] of casos) expect(leerImporte(t), t).toBe(v);
    for (let c = 0; c < 20000; c++) expect(leerImporte(aTexto(c))).toBe(c);
  });
});

describe('cargos', () => {
  it('el día 31 se ajusta al último día y se conserva después', () => {
    const s = sub({ dia: 31 });
    const dias = [1, 2, 3, 4].map((m) => cargosDelMes([s], indiceMes(2027, m))[0]!.fecha.d);
    expect(dias).toEqual([31, 28, 31, 30]);
    expect(diaDeCobro(31, 2028, 2)).toBe(29);
    expect(s.dia).toBe(31);
  });
  it('una anual del 29 de febrero', () => {
    const s = sub({ periodo: 'anual', mes: 2, dia: 29 });
    expect(cargosDelMes([s], indiceMes(2027, 2))[0]!.fecha.d).toBe(28);
    expect(cargosDelMes([s], indiceMes(2028, 2))[0]!.fecha.d).toBe(29);
    expect(cargosDelMes([s], indiceMes(2028, 3))).toHaveLength(0);
    expect(proximoDe(s, { a: 2027, m: 3, d: 1 })).toEqual({ a: 2028, m: 2, d: 29 });
  });
  it('mes actual: incluye hoy y excluye ayer', () => {
    const subs = [sub({ dia: 24 }), sub({ dia: 25, centimos: 1399 }), sub({ dia: 31, centimos: 1 }), sub({ dia: 26, pausada: true })];
    const hoy = { a: 2026, m: 12, d: 25 };
    const r = resumenMes(subs, indiceMes(2026, 12), hoy);
    expect([r.pendiente, r.total, r.pendientes.length, r.cargos.length]).toEqual([1400, 2400, 2, 3]);
    expect(resumenMes(subs, indiceMes(2027, 1), hoy)).toMatchObject({ tiempo: 'futuro', pendiente: 2400 });
    expect(resumenMes(subs, indiceMes(2026, 11), hoy)).toMatchObject({ tiempo: 'pasado', pendiente: 0, total: 2400 });
  });
  it('una anual ya pagada no se cobra hasta su primer año', () => {
    const hoy = { a: 2026, m: 12, d: 26 };
    const s = sub({ periodo: 'anual', mes: 1, dia: 1, primerAnio: 2028 });
    expect(cargosDelMes([s], indiceMes(2027, 1))).toHaveLength(0);
    expect([2028, 2029].map((a) => cargosDelMes([s], indiceMes(a, 1)).length)).toEqual([1, 1]);
    expect(proximoDe(s, hoy)).toEqual({ a: 2028, m: 1, d: 1 });
    expect(proximoDe(s, { a: 2028, m: 1, d: 2 })).toEqual({ a: 2029, m: 1, d: 1 });
    expect(estadisticas([s], hoy).prevision.reduce((t, p) => t + p.total, 0)).toBe(0);
    expect(leerCopia(crearCopia([s]))).toEqual([s]);
  });
  it('reparte por cuenta y la conserva en la copia', () => {
    const subs = [sub({ cuenta: 'comun', centimos: 300 }), sub({ cuenta: 'personal', centimos: 200 }), sub({ cuenta: 'comun', centimos: 50 }), sub({ centimos: 1 })];
    expect(porCuenta(subs.map((x) => ({ sub: x, centimos: x.centimos })))).toEqual([{ cuenta: 'personal', centimos: 200 }, { cuenta: 'comun', centimos: 350 }, { cuenta: undefined, centimos: 1 }]);
    expect(leerCopia(crearCopia(subs))).toEqual(subs);
  });
  it('próximos cargos cruzando el año, incluida una anual ya cobrada este mes', () => {
    const hoy = { a: 2026, m: 12, d: 30 };
    expect(proximosCargos([sub({ dia: 2 }), sub({ dia: 30 })], hoy, 3).map((c) => [c.fecha.a, c.fecha.d])).toEqual([[2026, 30], [2027, 2], [2027, 30]]);
    expect(proximosCargos([sub({ periodo: 'anual', mes: 12, dia: 1 })], hoy, 1)[0]!.fecha).toEqual({ a: 2027, m: 12, d: 1 });
    expect(proximosCargos([], hoy, 3)).toEqual([]);
  });
  it('estadísticas coherentes entre sí', () => {
    const subs = [sub({ centimos: 1399 }), sub({ centimos: 4990, periodo: 'anual', mes: 1 }), sub({ pausada: true })];
    const e = estadisticas(subs, { a: 2026, m: 12, d: 25 });
    expect(e).toMatchObject({ mensualRecurrente: 1399, anual: 1399 * 12 + 4990, promedioMensual: Math.round((1399 * 12 + 4990) / 12), pausadas: 1 });
    expect(e.prevision.reduce((s, p) => s + p.total, 0)).toBe(e.anual);
    expect(e.porCategoria.reduce((s, p) => s + p.anual, 0)).toBe(e.anual);
    expect(e.prevision[1]).toMatchObject({ mensual: 1399, anual: 4990 });
  });
  it('la instantánea de los widgets avanza de día y de mes', () => {
    const x = crearInstantanea([sub({ dia: 31, centimos: 500 }), sub({ dia: 1 })], { a: 2026, m: 12, d: 31 }, { diseno: 'papel', apariencia: 'auto' }, 2);
    expect(x.jornadas.map((j) => [j.fecha, j.pendienteCentimos])).toEqual([['2026-12-31', 500], ['2027-01-01', 1500]]);
  });
});

describe('catálogo', () => {
  it('reconoce por nombre', () => {
    const ids = ['netflix', 'NETFLIX', 'Disney plus', 'spotify familiar', 'Movistar+', 'max', 'Netflix casa', 'hbo max', 'youtube music'].map((t) => reconocer(t)?.id);
    expect(ids).toEqual(['netflix', 'netflix', 'disneyplus', 'spotify', 'movistar', 'hbomax', 'netflix', 'hbomax', 'youtube']);
    for (const t of ['', 'maximo', 'Gimnasio', 'net']) expect(reconocer(t), t).toBeUndefined();
    expect(buscarServicios('net')[0]!.id).toBe('netflix');
    for (const s of CATALOGO) expect(reconocer(s.nombre)?.id).toBe(s.id);
  });
});

describe('persistencia y copias', () => {
  const demo = crearDemo({ a: 2026, m: 12, d: 25 });
  it('guarda y recupera de IndexedDB', async () => {
    await guardarTodo(demo, AJUSTES_INICIALES);
    expect(await leerTodo()).toEqual({ suscripciones: demo, ajustes: AJUSTES_INICIALES });
    await guardarTodo([], { ...AJUSTES_INICIALES, tema: 'oscuro' });
    expect(await leerTodo()).toMatchObject({ suscripciones: [], ajustes: { tema: 'oscuro' } });
  });
  it('la copia de seguridad va y vuelve intacta', () => expect(leerCopia(crearCopia(demo))).toEqual(demo));
  it('conserva las marcas que esta versión aún no conoce', () => {
    const copia = (icono: string) => JSON.stringify({ app: 'espiral', version: 1, suscripciones: [{ ...demo[0], icono }] });
    expect(leerCopia(copia('marca:futura'))[0]!.icono).toBe('marca:futura');
    expect(leerCopia(copia('marca:../x'))[0]!.icono).toBe('inicial');
  });
  it('rechaza copias ajenas, dañadas o futuras', () => {
    const mala = (x: unknown) => () => leerCopia(typeof x === 'string' ? x : JSON.stringify(x));
    for (const x of ['{', 'null', '[]', { app: 'otra' }, { app: 'espiral', version: 2, suscripciones: [] }, { app: 'espiral', version: 1, suscripciones: [{ ...demo[0], centimos: 1.5 }] }, { app: 'espiral', version: 1, suscripciones: [{ ...demo[0], dia: 32 }] }])
      expect(mala(x)).toThrow(ErrorCopia);
  });
});
