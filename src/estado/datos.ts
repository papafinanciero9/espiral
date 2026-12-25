import { guardarTodo, leerTodo } from '../datos/bd';
import { crearDemo } from '../datos/demo';
import { fechaDeHoy, mismaFecha } from '../dominio/fechas';
import { crearInstantanea } from '../dominio/instantanea';
import type { Ajustes, Fecha, Suscripcion } from '../dominio/tipos';
import { crearAlmacen } from './almacen';
import { publicarInstantanea } from './puente';

export const AJUSTES_INICIALES: Ajustes = {
  tema: 'auto',
  iniciado: false,
  demo: false,
  widget: { tamano: 'mediano', diseno: 'papel', apariencia: 'auto' },
};

interface EstadoDatos {
  cargado: boolean;
  suscripciones: Suscripcion[];
  ajustes: Ajustes;
  hoy: Fecha;
  /** Falso si el navegador impide guardar (por ejemplo, algunos modos privados). */
  guardando: boolean;
}

export const datos = crearAlmacen<EstadoDatos>({
  cargado: false,
  suscripciones: [],
  ajustes: AJUSTES_INICIALES,
  hoy: fechaDeHoy(),
  guardando: true,
});

const canal = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('espiral');

export async function cargar() {
  try {
    const { suscripciones, ajustes } = await leerTodo();
    datos.cambiar({
      cargado: true,
      suscripciones,
      ajustes: ajustes
        ? { ...AJUSTES_INICIALES, ...ajustes, widget: { ...AJUSTES_INICIALES.widget, ...ajustes.widget } }
        : AJUSTES_INICIALES,
    });
  } catch {
    datos.cambiar({ cargado: true, guardando: false });
  }
}

let cola: Promise<void> = Promise.resolve();
function persistir() {
  // En cola: dos cambios seguidos nunca se pisan ni se guardan desordenados.
  cola = cola.then(async () => {
    const { suscripciones, ajustes } = datos.leer();
    try {
      await guardarTodo(suscripciones, ajustes);
      if (!datos.leer().guardando) datos.cambiar({ guardando: true });
      canal?.postMessage('cambio');
    } catch {
      datos.cambiar({ guardando: false });
    }
  });
  const { suscripciones, ajustes, hoy } = datos.leer();
  publicarInstantanea(crearInstantanea(suscripciones, hoy, ajustes.widget));
  return cola;
}

export function cambiarSuscripciones(f: (s: Suscripcion[]) => Suscripcion[], ajustes?: Partial<Ajustes>) {
  const e = datos.leer();
  datos.cambiar({ suscripciones: f(e.suscripciones), ajustes: { ...e.ajustes, ...ajustes } });
  return persistir();
}
export function cambiarAjustes(p: Partial<Ajustes>) {
  datos.cambiar({ ajustes: { ...datos.leer().ajustes, ...p } });
  return persistir();
}

export const guardarSuscripcion = (s: Suscripcion) => {
  void navigator.storage?.persist?.().catch(() => {});
  return cambiarSuscripciones((l) => (l.some((x) => x.id === s.id) ? l.map((x) => (x.id === s.id ? s : x)) : [...l, s]));
};
export const quitarSuscripcion = (id: string) => cambiarSuscripciones((l) => l.filter((x) => x.id !== id));
export const pausar = (id: string, pausada: boolean) =>
  cambiarSuscripciones((l) => l.map((x) => (x.id === id ? { ...x, pausada } : x)));
/** Devuelve una suscripción eliminada a su sitio, según el orden de alta. */
export const restaurar = (s: Suscripcion) =>
  cambiarSuscripciones((l) => [...l.filter((x) => x.id !== s.id), s].sort((x, y) => x.creada - y.creada));

export const cargarDemo = () => cambiarSuscripciones(() => crearDemo(datos.leer().hoy), { demo: true, iniciado: true });
export const empezarDeCero = () => cambiarSuscripciones(() => [], { demo: false, iniciado: true });

/** Mantiene «hoy» al día si la app queda abierta y recoge cambios de otras pestañas. */
export function vigilar() {
  const revisar = () => {
    const h = fechaDeHoy();
    if (!mismaFecha(h, datos.leer().hoy)) datos.cambiar({ hoy: h });
  };
  const reloj = setInterval(revisar, 30_000);
  document.addEventListener('visibilitychange', revisar);
  const recibir = () => void cargar();
  canal?.addEventListener('message', recibir);
  return () => {
    clearInterval(reloj);
    document.removeEventListener('visibilitychange', revisar);
    canal?.removeEventListener('message', recibir);
  };
}
