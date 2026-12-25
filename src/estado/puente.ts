import type { InstantaneaWidget } from '../dominio/instantanea';

/**
 * Puente con los contenedores nativos (ver documentacion/WIDGETS-NATIVOS.md).
 * En la web no hay receptor y no hace nada; en iOS y Android entrega la
 * instantánea para que el widget del sistema se refresque.
 */
interface VentanaNativa {
  webkit?: { messageHandlers?: { espiral?: { postMessage(x: string): void } } };
  EspiralAndroid?: { publicar(x: string): void };
}

export function publicarInstantanea(x: InstantaneaWidget) {
  const v = globalThis as unknown as VentanaNativa;
  const ios = v.webkit?.messageHandlers?.espiral;
  if (!ios && !v.EspiralAndroid) return;
  const json = JSON.stringify(x);
  ios?.postMessage(json);
  v.EspiralAndroid?.publicar(json);
}
