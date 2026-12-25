import { euros } from './dinero';
import { diasEntre, indiceMes, nombreMes, sumarDias, diasDelMes } from './fechas';
import { cargosDelMes, proximosCargos, resumenMes } from './cargos';
import type { DisenoWidget, Fecha, Suscripcion, Tema } from './tipos';

/**
 * Contrato entre la app y cualquier widget (web, WidgetKit o Glance).
 * Contiene ya calculadas las próximas jornadas para que el widget nativo cambie
 * de día sin abrir la app ni repetir las reglas de negocio en Swift o Kotlin.
 */
export interface InstantaneaWidget {
  version: 1;
  diseno: DisenoWidget;
  apariencia: Tema;
  jornadas: JornadaWidget[];
}
export interface JornadaWidget {
  /** AAAA-MM-DD, en hora local del dispositivo. */
  fecha: string;
  mes: string;
  pendienteCentimos: number;
  pendienteTexto: string;
  proximos: {
    id: string; nombre: string; icono: string; color: string;
    fecha: string; dias: number; centimos: number; importeTexto: string;
  }[];
  /** Marcas del minicalendario: día → colores de los servicios. */
  marcas: { dia: number; colores: string[] }[];
}

const iso = (f: Fecha) => `${f.a}-${String(f.m).padStart(2, '0')}-${String(f.d).padStart(2, '0')}`;

export function crearJornada(subs: readonly Suscripcion[], hoy: Fecha): JornadaWidget {
  const indice = indiceMes(hoy.a, hoy.m);
  const r = resumenMes(subs, indice, hoy);
  const cargos = cargosDelMes(subs, indice);
  return {
    fecha: iso(hoy),
    mes: nombreMes(indice),
    pendienteCentimos: r.pendiente,
    pendienteTexto: euros(r.pendiente),
    proximos: proximosCargos(subs, hoy, 3).map(({ sub, fecha }) => ({
      id: sub.id, nombre: sub.nombre, icono: sub.icono, color: sub.color,
      fecha: iso(fecha), dias: diasEntre(hoy, fecha), centimos: sub.centimos, importeTexto: euros(sub.centimos),
    })),
    marcas: Array.from({ length: diasDelMes(hoy.a, hoy.m) }, (_, i) => ({
      dia: i + 1,
      colores: cargos.filter((c) => c.fecha.d === i + 1).map((c) => c.sub.color),
    })).filter((x) => x.colores.length > 0),
  };
}

export const crearInstantanea = (
  subs: readonly Suscripcion[],
  hoy: Fecha,
  opciones: { diseno: DisenoWidget; apariencia: Tema },
  dias = 14,
): InstantaneaWidget => ({
  version: 1,
  ...opciones,
  jornadas: Array.from({ length: dias }, (_, i) => crearJornada(subs, sumarDias(hoy, i))),
});
