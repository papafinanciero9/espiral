import { crearAlmacen } from './almacen';

interface EventoInstalar extends Event { prompt(): Promise<unknown> }
export const instalacion = crearAlmacen<{ evento: EventoInstalar | null }>({ evento: null });
if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instalacion.cambiar({ evento: e as EventoInstalar }); });
  addEventListener('appinstalled', () => instalacion.cambiar({ evento: null }));
}
export const instalada = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const esIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
