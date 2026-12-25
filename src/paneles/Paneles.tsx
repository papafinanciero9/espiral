import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { cerrar, ui, volver } from '../estado/ui';
import { PanelAjustes } from './PanelAjustes';
import { PanelCatalogo } from './PanelCatalogo';
import { PanelDia } from './PanelDia';
import { PanelFormulario } from './PanelFormulario';
import { PanelGestion } from './PanelGestion';
import { PanelMes } from './PanelMes';

export interface PropsPanel {
  alCerrar: () => void;
  alVolver?: (() => void) | undefined;
}

export function Paneles() {
  const paneles = ui.usar((s) => s.paneles);
  const abierto = paneles.length > 0;

  useEffect(() => {
    if (!abierto) return;
    const raiz = document.documentElement;
    raiz.style.overflow = 'hidden';
    return () => { raiz.style.overflow = ''; };
  }, [abierto]);

  // El botón «Atrás» de Android (o del navegador) cierra el panel en vez de salir.
  useEffect(() => {
    if (!abierto) return;
    let porAtras = false;
    try { history.pushState({ panel: true }, ''); } catch { return; }
    const atras = () => { porAtras = true; cerrar(); };
    addEventListener('popstate', atras);
    return () => {
      removeEventListener('popstate', atras);
      if (!porAtras && history.state?.panel) history.back();
    };
  }, [abierto]);

  const p = paneles.at(-1);
  const comun: PropsPanel = { alCerrar: cerrar, alVolver: paneles.length > 1 ? volver : undefined };
  return (
    <>
    <AnimatePresence>
      {abierto && (
        <motion.div key="velo" className="fixed inset-0 z-40" style={{ background: 'var(--velo)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
      )}
    </AnimatePresence>
    <AnimatePresence>
      {p?.tipo === 'dia' && <PanelDia key={`dia${paneles.length}`} fecha={p.fecha} {...comun} />}
      {p?.tipo === 'mes' && <PanelMes key="mes" {...comun} />}
      {p?.tipo === 'catalogo' && <PanelCatalogo key="catalogo" dia={p.dia} mes={p.mes} {...comun} />}
      {p?.tipo === 'formulario' && <PanelFormulario key={`form${paneles.length}`} {...p} {...comun} />}
      {p?.tipo === 'gestion' && <PanelGestion key="gestion" {...comun} />}
      {p?.tipo === 'ajustes' && <PanelAjustes key="ajustes" {...comun} />}
    </AnimatePresence>
    </>
  );
}
