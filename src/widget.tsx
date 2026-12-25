import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { TAMANOS, Widget } from './componentes/Widget';
import { cargar, datos, vigilar } from './estado/datos';
import { aplicarTema } from './estado/acciones';
import type { TamanoWidget } from './dominio/tipos';
import { useModo } from './vistas/Widgets';
import './estilos/app.css';

/** Ventana propia del widget: lee los mismos datos y se refresca cuando cambian en la app. */
function PaginaWidget() {
  const { cargado, suscripciones, hoy, ajustes } = datos.usar((s) => s);
  const modo = useModo(ajustes.widget.apariencia === 'auto' ? ajustes.tema : ajustes.widget.apariencia);
  useEffect(() => {
    void cargar();
    return vigilar();
  }, []);
  useEffect(() => { if (cargado) aplicarTema(ajustes.tema); }, [cargado, ajustes.tema]);
  if (!cargado) return null;
  const pedido = new URLSearchParams(location.search).get('tamano');
  const tamano = pedido && Object.hasOwn(TAMANOS, pedido) ? (pedido as TamanoWidget) : ajustes.widget.tamano;
  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <a href="./" aria-label="Abrir Suscripciones" className="pulsa block w-full rounded-[24px]" style={{ maxWidth: TAMANOS[tamano].ancho }}>
        <Widget tamano={tamano} diseno={ajustes.widget.diseno} modo={modo} subs={suscripciones} hoy={hoy} />
      </a>
    </main>
  );
}
createRoot(document.getElementById('raiz')!).render(<PaginaWidget />);
