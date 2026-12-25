import type { Fecha, Suscripcion } from '../dominio/tipos';
import { fechaDeHoy, indiceMes, limitarMes } from '../dominio/fechas';
import { crearAlmacen } from './almacen';

export type Vista = 'calendario' | 'estadisticas' | 'widgets';
export type Panel =
  | { tipo: 'dia'; fecha: Fecha }
  | { tipo: 'mes' }
  | { tipo: 'catalogo'; dia?: number; mes?: number }
  | { tipo: 'formulario'; sub?: Suscripcion; servicio?: string; nombre?: string; dia?: number; mes?: number }
  | { tipo: 'gestion' }
  | { tipo: 'ajustes' };
export interface Aviso {
  id: number;
  texto: string;
  accion?: { texto: string; hacer: () => void };
  fijo?: boolean;
}

const h = fechaDeHoy();
export const ui = crearAlmacen<{ vista: Vista; mes: number; paneles: Panel[]; aviso: Aviso | null }>({
  vista: 'calendario',
  mes: indiceMes(h.a, h.m),
  paneles: [],
  aviso: null,
});

const VISTAS: Vista[] = ['calendario', 'estadisticas', 'widgets'];
export const leerVista = () => {
  const v = location.hash.slice(1) as Vista;
  ui.cambiar({ vista: VISTAS.includes(v) ? v : 'calendario' });
};
export const irAVista = (vista: Vista) => {
  ui.cambiar({ vista });
  try {
    history.replaceState(history.state, '', vista === 'calendario' ? location.pathname + location.search : `#${vista}`);
  } catch {
    /* en marcos aislados la dirección no se puede cambiar */
  }
  window.scrollTo({ top: 0 });
};

export const irAMes = (i: number) => ui.cambiar({ mes: limitarMes(i) });

export const abrir = (p: Panel) => ui.cambiar({ paneles: [...ui.leer().paneles, p] });
/** Retira solo el panel de arriba; el anterior reaparece como estaba. */
export const volver = () => ui.cambiar({ paneles: ui.leer().paneles.slice(0, -1) });
export const cerrar = () => ui.cambiar({ paneles: [] });

let n = 0;
export const avisar = (texto: string, accion?: Aviso['accion'], fijo = false) =>
  ui.cambiar({ aviso: { id: ++n, texto, ...(accion && { accion }), fijo } });
export const quitarAviso = (id: number) => {
  if (ui.leer().aviso?.id === id) ui.cambiar({ aviso: null });
};
