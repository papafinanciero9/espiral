import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { CalendarDays, ChartNoAxesColumn, LayoutGrid, ListChecks, Moon, Plus, Settings, Sun } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { Avisos } from './componentes/Aviso';
import { Calendario } from './componentes/Calendario';
import { alternarTema, aplicarTema } from './estado/acciones';
import { cargar, datos, vigilar } from './estado/datos';
import { abrir, irAMes, irAVista, leerVista, ui, type Vista } from './estado/ui';
import { indiceMes } from './dominio/fechas';
import { Paneles } from './paneles/Paneles';
import { Bienvenida } from './vistas/Bienvenida';
import { Estadisticas } from './vistas/Estadisticas';
import { ListaCargos } from './vistas/ListaCargos';
import { Resumen } from './vistas/Resumen';
import { useModo, Widgets } from './vistas/Widgets';

const VISTAS: { id: Vista; nombre: string; icono: ReactNode }[] = [
  { id: 'calendario', nombre: 'Calendario', icono: <CalendarDays size={21} /> },
  { id: 'estadisticas', nombre: 'Estadísticas', icono: <ChartNoAxesColumn size={21} /> },
  { id: 'widgets', nombre: 'Widgets', icono: <LayoutGrid size={21} /> },
];

function Marca() {
  return (
    <button type="button" className="pulsa flex min-h-11 items-center gap-2.5 rounded-xl" aria-label="Suscripciones. Ir al mes actual" onClick={() => { const h = datos.leer().hoy; irAMes(indiceMes(h.a, h.m)); irAVista('calendario'); }}>
      <svg width="27" height="28" viewBox="0 0 27 28" aria-hidden>
        <rect x="1" y="5" width="25" height="22" rx="6.5" fill="var(--acento)" />
        <g stroke="var(--tinta)" strokeWidth="2.4" strokeLinecap="round"><path d="M7.5 2v7M13.5 2v7M19.5 2v7" /></g>
        <g fill="#fff"><g opacity=".5"><circle cx="7.5" cy="15" r="1.5" /><circle cx="13.5" cy="15" r="1.5" /><circle cx="19.5" cy="15" r="1.5" /><circle cx="7.5" cy="21" r="1.5" /><circle cx="19.5" cy="21" r="1.5" /></g><circle cx="13.5" cy="21" r="2.7" /></g>
      </svg>
      <span className="text-[1.0625rem] font-bold tracking-[-0.035em] min-[350px]:text-lg">Suscripciones</span>
    </button>
  );
}

function Navegacion() {
  const vista = ui.usar((s) => s.vista);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-center gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+0.875rem)] lg:absolute lg:top-5 lg:bottom-auto lg:pb-0">
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-32 lg:hidden" style={{ background: 'linear-gradient(to top, var(--fondo) 30%, transparent)' }} />
      <nav aria-label="Secciones" className="pointer-events-auto flex min-w-0 rounded-full p-1.5 shadow-flota backdrop-blur-xl lg:p-1" style={{ background: 'var(--barra)' }}>
        {VISTAS.map((v) => {
          const activa = vista === v.id;
          return (
            <button key={v.id} type="button" aria-current={activa ? 'page' : undefined} className="relative flex h-[52px] w-[86px] min-w-0 shrink flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[0.6875rem] font-semibold lg:h-10 lg:w-auto lg:flex-row lg:gap-2 lg:px-4 lg:text-[0.9375rem]" onClick={() => irAVista(v.id)}>
              {activa && <motion.span layoutId="seccion" className="absolute inset-0 rounded-full bg-relleno-2" transition={{ type: 'spring', stiffness: 460, damping: 38 }} />}
              <span className={`relative ${activa ? '' : 'text-tinta-2'} lg:[&_svg]:size-[18px]`}>{v.icono}</span>
              <span className={`relative ${activa ? '' : 'text-tinta-2'}`}>{v.nombre}</span>
            </button>
          );
        })}
      </nav>
      <button type="button" aria-label="Añadir suscripción" className="pulsa pointer-events-auto grid size-[60px] shrink-0 place-items-center rounded-full bg-tinta text-papel shadow-flota lg:hidden" onClick={() => abrir({ tipo: 'catalogo' })}>
        <Plus size={26} strokeWidth={2.4} />
      </button>
    </div>
  );
}

function Cabecera() {
  const tema = datos.usar((s) => s.ajustes.tema);
  const modo = useModo(tema);
  const b = 'pulsa grid size-11 place-items-center rounded-full hover:bg-relleno';
  return (
    <header className="flex items-center justify-between lg:h-12">
      <Marca />
      <div className="-mr-2.5 flex items-center">
        <button type="button" className={b} aria-label="Gestionar suscripciones" title="Suscripciones" onClick={() => abrir({ tipo: 'gestion' })}><ListChecks size={21} /></button>
        <button type="button" className={b} aria-label={modo === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} title="Tema" onClick={alternarTema}>{modo === 'oscuro' ? <Sun size={21} /> : <Moon size={21} />}</button>
        <button type="button" className={b} aria-label="Ajustes" title="Ajustes" onClick={() => abrir({ tipo: 'ajustes' })}><Settings size={21} /></button>
        <button type="button" className="pulsa ml-2 mr-2.5 hidden h-11 items-center gap-1.5 rounded-full bg-tinta pr-5 pl-4 font-semibold text-papel lg:flex" onClick={() => abrir({ tipo: 'catalogo' })}><Plus size={18} strokeWidth={2.6} /> Añadir</button>
      </div>
    </header>
  );
}

function Principal() {
  const demo = datos.usar((s) => s.ajustes.demo);
  return (
    <div className="grid gap-y-7 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8">
      <div className="lg:col-start-2 lg:pt-3"><Resumen /></div>
      <div className="-mx-2 sm:mx-0 lg:col-start-1 lg:row-span-2 lg:row-start-1"><Calendario /></div>
      <div className="mt-2 lg:col-start-2 lg:mt-0">
        <ListaCargos />
        {demo && (
          <p className="mt-6 text-sm text-tinta-2">
            Estás viendo datos de ejemplo.{' '}
            <button type="button" className="-my-3 min-h-11 font-semibold text-tinta underline decoration-1 underline-offset-4" onClick={() => abrir({ tipo: 'ajustes' })}>Empezar con los tuyos</button>
          </p>
        )}
      </div>
    </div>
  );
}

export function App() {
  const { cargado, ajustes, guardando } = datos.usar((s) => s);
  const vista = ui.usar((s) => s.vista);
  const hayPanel = ui.usar((s) => s.paneles.length > 0);

  useEffect(() => {
    leerVista();
    void cargar().then(() => {
      // Accesos directos de la app instalada.
      const accion = new URLSearchParams(location.search).get('accion');
      if (accion === 'nueva' && datos.leer().ajustes.iniciado) abrir({ tipo: 'catalogo' });
    });
    addEventListener('hashchange', leerVista);
    const parar = vigilar();
    return () => { parar(); removeEventListener('hashchange', leerVista); };
  }, []);

  useEffect(() => {
    if (!cargado) return;
    aplicarTema(ajustes.tema);
    const m = matchMedia('(prefers-color-scheme: dark)');
    const f = () => aplicarTema(ajustes.tema);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [cargado, ajustes.tema]);

  if (!cargado) return null;
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {!ajustes.iniciado ? (
          <Bienvenida key="bienvenida" />
        ) : (
          <motion.div
            key="app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} inert={hayPanel || undefined}
            className="relative mx-auto max-w-[1160px] px-5 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-[calc(env(safe-area-inset-bottom)+7.5rem)] sm:max-lg:max-w-[620px] lg:px-8 lg:pt-5 lg:pb-14"
          >
            <Cabecera />
            {!guardando && <p role="alert" className="mt-3 rounded-2xl bg-relleno px-4 py-3 text-[0.9375rem]">No se pueden guardar los datos en este navegador. Si estás en modo privado, prueba en una ventana normal.</p>}
            <main className="mt-4 lg:mt-9">
              <motion.div key={vista} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                {vista === 'calendario' ? <Principal /> : vista === 'estadisticas' ? <Estadisticas /> : <Widgets />}
              </motion.div>
            </main>
            <Navegacion />
          </motion.div>
        )}
      </AnimatePresence>
      <Paneles />
      <Avisos />
    </MotionConfig>
  );
}
