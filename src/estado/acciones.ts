import type { Suscripcion, Tema } from '../dominio/tipos';
import { cambiarAjustes, pausar, quitarSuscripcion, restaurar } from './datos';
import { avisar } from './ui';

export function eliminarConDeshacer(s: Suscripcion) {
  void quitarSuscripcion(s.id);
  avisar(`${s.nombre} eliminada`, { texto: 'Deshacer', hacer: () => void restaurar(s) });
}

export function alternarPausa(s: Suscripcion) {
  void pausar(s.id, !s.pausada);
  avisar(s.pausada ? `${s.nombre} vuelve a contar` : `${s.nombre} en pausa`, { texto: 'Deshacer', hacer: () => void pausar(s.id, s.pausada) });
}

/** El modo se guarda también en localStorage para pintarlo antes de que cargue la app. */
export function aplicarTema(tema: Tema) {
  const oscuro = tema === 'oscuro' || (tema === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const raiz = document.documentElement;
  raiz.dataset.modo = oscuro ? 'oscuro' : 'claro';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? '#11100f' : '#efece7');
  try {
    localStorage.setItem('espiral-tema', tema);
  } catch {
    /* sin almacenamiento, el tema se resuelve al cargar los ajustes */
  }
}

export function cambiarTema(tema: Tema) {
  const hacer = () => {
    aplicarTema(tema);
    void cambiarAjustes({ tema });
  };
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(hacer);
  else hacer();
}
export const alternarTema = () => cambiarTema(document.documentElement.dataset.modo === 'oscuro' ? 'claro' : 'oscuro');
