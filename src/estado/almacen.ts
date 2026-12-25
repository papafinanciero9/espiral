import { useSyncExternalStore } from 'react';

export function crearAlmacen<T extends object>(inicial: T) {
  let estado = inicial;
  const oyentes = new Set<() => void>();
  const suscribir = (f: () => void) => {
    oyentes.add(f);
    return () => void oyentes.delete(f);
  };
  return {
    leer: () => estado,
    cambiar(p: Partial<T>) {
      estado = { ...estado, ...p };
      oyentes.forEach((f) => f());
    },
    suscribir,
    /** El selector debe devolver una referencia estable del estado, no un objeto nuevo. */
    usar: <R>(sel: (s: T) => R): R => useSyncExternalStore(suscribir, () => sel(estado)),
  };
}
