import { indiceMes, deIndice, sumarDias } from '../dominio/fechas';
import type { Fecha, Suscripcion } from '../dominio/tipos';
import { servicio } from './catalogo';

/** Datos realistas repartidos alrededor de hoy, para que la demo siempre tenga algo que contar. */
export function crearDemo(hoy: Fecha): Suscripcion[] {
  const base = Date.now();
  let n = 0;
  const alta = (id: string, centimos: number, dia: number, extra: Partial<Suscripcion> = {}): Suscripcion => {
    const x = servicio(id)!;
    return {
      id: `demo-${id}`, nombre: x.nombre, centimos, dia, periodo: 'mensual', mes: null, icono: `marca:${id}`,
      color: x.color, categoria: x.categoria, pausada: false, creada: base + n++, ...extra,
    };
  };
  const en = (d: number) => sumarDias(hoy, d).d;
  const mesEn = (k: number) => deIndice(indiceMes(hoy.a, hoy.m) + k).m;
  return [
    alta('netflix', 1499, en(1)),
    alta('spotify', 1199, en(3)),
    alta('icloud', 299, en(3)),
    alta('chatgpt', 2300, en(3)),
    alta('youtube', 1399, en(5)),
    alta('disneyplus', 1099, 31),
    alta('claude', 2178, en(-4)),
    alta('playstation', 899, en(-9)),
    alta('hbomax', 1099, en(-9)),
    alta('microsoft365', 1000, en(-15)),
    alta('movistar', 999, en(-20)),
    alta('amazonprime', 4990, 14, { periodo: 'anual', mes: mesEn(1) }),
    alta('canva', 11000, 8, { periodo: 'anual', mes: mesEn(4) }),
    alta('duolingo', 6799, 22, { periodo: 'anual', mes: mesEn(8) }),
    {
      id: 'demo-gimnasio', nombre: 'Gimnasio', centimos: 3490, dia: en(-15), periodo: 'mensual', mes: null,
      icono: 'simbolo:gimnasio', color: '#2B7F74', categoria: 'otros', pausada: false, creada: base + n++,
    },
    alta('dazn', 1999, 12, { pausada: true }),
  ];
}
