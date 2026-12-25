import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Ajustes, Suscripcion } from '../dominio/tipos';

interface Esquema extends DBSchema {
  suscripciones: { key: string; value: Suscripcion };
  ajustes: { key: 'ajustes'; value: Ajustes };
}

let conexion: Promise<IDBPDatabase<Esquema>> | null = null;
const abrir = () => {
  if (!conexion) {
    conexion = openDB<Esquema>('espiral', 1, {
      // Cada versión futura añade su paso aquí, sin tocar los anteriores.
      upgrade(db, desde) {
        if (desde < 1) {
          db.createObjectStore('suscripciones', { keyPath: 'id' });
          db.createObjectStore('ajustes');
        }
      },
      blocking: (_a, _b, ev) => (ev.target as IDBDatabase).close(),
      terminated: () => (conexion = null),
    });
    conexion.catch(() => (conexion = null));
  }
  return conexion;
};

export async function leerTodo() {
  const db = await abrir();
  const [suscripciones, ajustes] = await Promise.all([db.getAll('suscripciones'), db.get('ajustes', 'ajustes')]);
  return { suscripciones: suscripciones.sort((x, y) => x.creada - y.creada), ajustes };
}

/** Escribe el estado completo en una sola transacción: o se guarda todo, o nada. */
export async function guardarTodo(suscripciones: readonly Suscripcion[], ajustes: Ajustes) {
  const db = await abrir();
  const tx = db.transaction(['suscripciones', 'ajustes'], 'readwrite');
  const almacen = tx.objectStore('suscripciones');
  void almacen.clear();
  for (const s of suscripciones) void almacen.put(s);
  void tx.objectStore('ajustes').put(ajustes, 'ajustes');
  await tx.done;
}
