import { motion, useReducedMotion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';
import { Segmentos } from '../componentes/basicos';
import { useMedia } from '../componentes/ganchos';
import { TAMANOS, Widget } from '../componentes/Widget';
import type { DisenoWidget, TamanoWidget, Tema } from '../dominio/tipos';
import { cambiarAjustes, datos } from '../estado/datos';
import { irAVista, irAMes } from '../estado/ui';
import { indiceMes } from '../dominio/fechas';

export function useModo(tema: Tema): 'claro' | 'oscuro' {
  const sistema = useMedia('(prefers-color-scheme: dark)');
  return tema === 'auto' ? (sistema ? 'oscuro' : 'claro') : tema;
}

export function Widgets() {
  const { suscripciones: subs, hoy, ajustes } = datos.usar((s) => s);
  const { widget } = ajustes;
  // En automático, el widget acompaña al tema que ya tiene la app.
  const modo = useModo(widget.apariencia === 'auto' ? ajustes.tema : widget.apariencia);
  const poner = (p: Partial<typeof widget>) => void cambiarAjustes({ widget: { ...widget, ...p } });
  const carril = useRef<HTMLDivElement>(null);
  const quieto = useReducedMotion();
  const primera = useRef(true);
  // En móvil, el tamaño elegido queda siempre centrado en el carrusel.
  useEffect(() => {
    const c = carril.current;
    const el = c?.querySelector<HTMLElement>(`[data-tamano="${widget.tamano}"]`);
    if (c && el) c.scrollTo({ left: el.offsetLeft - (c.clientWidth - el.offsetWidth) / 2, behavior: primera.current || quieto ? 'auto' : 'smooth' });
    primera.current = false;
  }, [widget.tamano, quieto]);
  // Y al deslizarlo, el que queda en el centro pasa a ser el elegido.
  const reposo = useRef<ReturnType<typeof setTimeout>>(undefined);
  const alDeslizar = () => {
    clearTimeout(reposo.current);
    reposo.current = setTimeout(() => {
      const c = carril.current;
      if (!c || c.scrollWidth <= c.clientWidth) return;
      const centro = c.scrollLeft + c.clientWidth / 2;
      const cerca = [...c.querySelectorAll<HTMLElement>('[data-tamano]')].sort(
        (x, y) => Math.abs(x.offsetLeft + x.offsetWidth / 2 - centro) - Math.abs(y.offsetLeft + y.offsetWidth / 2 - centro),
      )[0]?.dataset.tamano as TamanoWidget | undefined;
      const { widget: w } = datos.leer().ajustes;
      if (cerca && cerca !== w.tamano) void cambiarAjustes({ widget: { ...w, tamano: cerca } });
    }, 140);
  };
  useEffect(() => () => clearTimeout(reposo.current), []);
  const abrirApp = () => { irAMes(indiceMes(hoy.a, hoy.m)); irAVista('calendario'); };

  return (
    <div className="lg:grid lg:grid-cols-[1fr_340px] lg:grid-rows-[auto_1fr] lg:gap-x-16">
      <div className="lg:col-start-2">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.03em]">Widgets</h1>
        <p className="mt-1.5 text-tinta-2">Lo que queda por pagar, de un vistazo. Pulsa uno para volver al calendario.</p>
      </div>
      <div
        ref={carril}
        onScroll={alDeslizar}
        style={{ '--alto-widget': widget.tamano === 'grande' ? 'min(382px, calc((100vw - 40px) * 1.05))' : widget.tamano === 'mediano' ? 'min(170px, calc((100vw - 40px) * 0.467))' : '170px' } as CSSProperties}
        className="carril relative -mx-5 mt-2 flex h-[calc(var(--alto-widget)+90px)] snap-x snap-mandatory items-start gap-6 overflow-x-auto overflow-y-hidden px-5 pt-5 transition-[height] duration-300 lg:h-auto lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:grid lg:grid-cols-[170px_1fr] lg:items-start lg:gap-x-10 lg:gap-y-8 lg:overflow-visible lg:px-0 lg:pt-3">
        {(Object.keys(TAMANOS) as TamanoWidget[]).map((k, i) => (
          <motion.figure
            key={k}
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            data-tamano={k}
            className={`w-full shrink-0 snap-center ${k === 'pequeno' ? 'ml-auto lg:ml-0' : ''} ${k === 'grande' ? 'lg:col-span-2' : ''}`} style={{ maxWidth: TAMANOS[k].ancho }}
          >
            <button type="button" className="pulsa block w-full rounded-[24px]" aria-label={`Widget ${TAMANOS[k].nombre.toLowerCase()}. Abrir la aplicación`} onClick={abrirApp}>
              <Widget tamano={k} diseno={widget.diseno} modo={modo} subs={subs} hoy={hoy} />
            </button>
            <figcaption className="mt-3 text-center text-sm text-tinta-2">
              <span className={widget.tamano === k ? 'font-semibold text-tinta' : ''}>{TAMANOS[k].nombre}</span> · {TAMANOS[k].medida}
            </figcaption>
          </motion.figure>
        ))}
      </div>
      <div className="lg:col-start-2 lg:row-start-2">
        <div className="mt-5 grid gap-4">
          <div><p className="mb-1.5 text-[0.9375rem] font-semibold">Diseño</p>
            <Segmentos<DisenoWidget> etiqueta="Diseño" valor={widget.diseno} alCambiar={(diseno) => poner({ diseno })} opciones={[{ valor: 'papel', texto: 'Espiral' }, { valor: 'liso', texto: 'Liso' }, { valor: 'rojo', texto: 'Rojo' }]} /></div>
          <div><p className="mb-1.5 text-[0.9375rem] font-semibold">Aspecto</p>
            <Segmentos<Tema> etiqueta="Aspecto" valor={widget.apariencia} alCambiar={(apariencia) => poner({ apariencia })} opciones={[{ valor: 'auto', texto: 'Automático' }, { valor: 'claro', texto: 'Claro' }, { valor: 'oscuro', texto: 'Oscuro' }]} /></div>
          <div><p className="mb-1.5 text-[0.9375rem] font-semibold">Tu tamaño</p>
            <Segmentos<TamanoWidget> etiqueta="Tamaño" valor={widget.tamano} alCambiar={(tamano) => poner({ tamano })} opciones={(Object.keys(TAMANOS) as TamanoWidget[]).map((k) => ({ valor: k, texto: TAMANOS[k].nombre }))} /></div>
        </div>
        {!__UNICO__ && (
          <a href="./widget.html" target="_blank" rel="noopener" className="pulsa mt-4 flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-tinta px-5 font-semibold text-papel">
            Abrir el widget {TAMANOS[widget.tamano].nombre.toLowerCase()} <ExternalLink size={17} />
          </a>
        )}
        <p className="mt-3 text-sm text-tinta-2">
          {!__UNICO__ && 'Se abre en su propia ventana y se actualiza solo. '}Para tenerlo en la pantalla de inicio del móvil hace falta la versión nativa de Espiral.
        </p>
      </div>
    </div>
  );
}
