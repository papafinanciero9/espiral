import { ChevronRight, Copy, Download, RotateCcw, Smartphone, Sparkles, Upload } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { Boton, Segmentos } from '../componentes/basicos';
import { PanelInferior } from '../componentes/PanelInferior';
import { crearCopia, ErrorCopia, leerCopia } from '../datos/copia';
import type { Suscripcion } from '../dominio/tipos';
import { cambiarTema } from '../estado/acciones';
import { cambiarSuscripciones, cargarDemo, datos, empezarDeCero } from '../estado/datos';
import { esIOS, instalacion, instalada } from '../estado/instalacion';
import { avisar, cerrar } from '../estado/ui';
import type { PropsPanel } from './Paneles';

function Fila({ icono, titulo, detalle, ...p }: { icono: ReactNode; titulo: string; detalle?: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="flex min-h-[58px] w-full items-center gap-3.5 border-b border-linea py-2 text-left last:border-0 active:opacity-60 disabled:opacity-40" {...p}>
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-relleno">{icono}</span>
      <span className="min-w-0 flex-1"><span className="block font-medium">{titulo}</span>{detalle && <span className="block text-sm text-tinta-2">{detalle}</span>}</span>
      <ChevronRight size={18} className="shrink-0 text-tinta-2" />
    </button>
  );
}
const Seccion = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section className="mt-6"><h3 className="mb-1.5 text-[0.9375rem] font-semibold text-tinta-2">{titulo}</h3>{children}</section>
);

type Pregunta = { titulo: string; texto: string; acciones: { texto: string; tono?: 'suave' | 'peligro'; hacer: () => void }[] };

export function PanelAjustes({ alCerrar, alVolver }: PropsPanel) {
  const { ajustes, suscripciones: subs, guardando } = datos.usar((s) => s);
  const evento = instalacion.usar((s) => s.evento);
  const archivo = useRef<HTMLInputElement>(null);
  const [pregunta, setPregunta] = useState<Pregunta | null>(null);
  const [error, setError] = useState('');

  /** Cualquier sustitución completa de los datos se puede deshacer. */
  const sustituir = (hacer: () => unknown, texto: string) => {
    const antes = datos.leer();
    hacer();
    cerrar();
    avisar(texto, antes.suscripciones.length ? { texto: 'Deshacer', hacer: () => void cambiarSuscripciones(() => antes.suscripciones, { demo: antes.ajustes.demo }) } : undefined);
  };
  const nombreArchivo = () => {
    const h = datos.leer().hoy;
    return `suscripciones-${h.a}-${String(h.m).padStart(2, '0')}-${String(h.d).padStart(2, '0')}.json`;
  };
  const exportar = async () => {
    const f = new File([crearCopia(subs)], nombreArchivo(), { type: 'application/json' });
    // En iPhone, la hoja de compartir permite guardarla en Archivos o iCloud.
    if (esIOS() && navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
      } catch (e) {
        if ((e as Error).name !== 'AbortError') setError('No se ha podido compartir la copia. Prueba a copiarla como texto.');
      }
      return;
    }
    const url = URL.createObjectURL(f);
    Object.assign(document.createElement('a'), { href: url, download: f.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    avisar('Copia de seguridad descargada');
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(crearCopia(subs));
      avisar('Copia guardada en el portapapeles');
    } catch {
      setError('El navegador no permite usar el portapapeles.');
    }
  };
  const importar = async (f: File) => {
    setError('');
    try {
      if (f.size > 5_000_000) throw new ErrorCopia('El archivo es demasiado grande para ser una copia de Suscripciones.');
      const nuevas = leerCopia(await f.text());
      const n = nuevas.length === 1 ? '1 suscripción' : `${nuevas.length} suscripciones`;
      const poner = (l: Suscripcion[]) => sustituir(() => cambiarSuscripciones(() => l, { demo: false, iniciado: true }), `${n} importadas`.replace('1 suscripción importadas', '1 suscripción importada'));
      if (subs.length === 0) return poner(nuevas);
      setPregunta({
        titulo: `La copia contiene ${n}`,
        texto: `Ahora tienes ${subs.length}. Al combinar, las que coincidan se quedan como en la copia.`,
        acciones: [
          { texto: 'Combinar', hacer: () => poner([...new Map([...subs, ...nuevas].map((s) => [s.id, s])).values()]) },
          { texto: 'Reemplazar todo', tono: 'peligro', hacer: () => poner(nuevas) },
        ],
      });
    } catch (e) {
      setError(e instanceof ErrorCopia ? e.message : 'No se ha podido leer el archivo.');
    }
  };

  if (pregunta)
    return (
      <PanelInferior titulo={pregunta.titulo} alCerrar={alCerrar} alVolver={() => setPregunta(null)}>
        <p className="mb-5 text-center text-tinta-2">{pregunta.texto}</p>
        <div className="grid gap-2.5">
          {pregunta.acciones.map((x) => <Boton key={x.texto} tono={x.tono ?? 'principal'} onClick={x.hacer}>{x.texto}</Boton>)}
          <Boton tono="suave" onClick={() => setPregunta(null)}>Cancelar</Boton>
        </div>
      </PanelInferior>
    );

  return (
    <PanelInferior titulo="Ajustes" alCerrar={alCerrar} alVolver={alVolver}>
      <Seccion titulo="Aspecto">
        <Segmentos etiqueta="Tema" valor={ajustes.tema} alCambiar={cambiarTema} opciones={[{ valor: 'auto', texto: 'Automático' }, { valor: 'claro', texto: 'Claro' }, { valor: 'oscuro', texto: 'Oscuro' }]} />
      </Seccion>

      {!instalada() && (evento || esIOS()) && (
        <Seccion titulo="Aplicación">
          {evento ? (
            <Fila icono={<Smartphone size={18} />} titulo="Instalar Suscripciones" detalle="Se abre como una app y funciona sin conexión" onClick={() => void evento.prompt()} />
          ) : (
            <p className="text-[0.9375rem]">Para instalarla en tu iPhone, pulsa <b>Compartir</b> en Safari y elige <b>Añadir a pantalla de inicio</b>.</p>
          )}
        </Seccion>
      )}

      <Seccion titulo="Copia de seguridad">
        {/* La versión de un solo archivo suele abrirse en marcos que bloquean las descargas. */}
        {!__UNICO__ && <Fila icono={<Download size={18} />} titulo="Exportar" detalle="Guarda un archivo con tus suscripciones" disabled={!subs.length} onClick={() => void exportar()} />}
        <Fila icono={<Copy size={18} />} titulo="Copiar como texto" disabled={!subs.length} onClick={() => void copiar()} />
        <Fila icono={<Upload size={18} />} titulo="Importar" detalle="Desde un archivo exportado con esta app" onClick={() => archivo.current?.click()} />
        <input ref={archivo} type="file" accept="application/json,.json" hidden aria-label="Archivo de copia de seguridad" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importar(f); }} />
        {error && <p role="alert" className="mt-2 rounded-2xl bg-relleno px-4 py-3 text-[0.9375rem] font-medium text-acento-tinta">{error}</p>}
      </Seccion>

      <Seccion titulo="Datos">
        <Fila
          icono={<Sparkles size={18} />} titulo="Cargar la demostración" detalle="Suscripciones de ejemplo para probar la app"
          onClick={() => subs.length && !ajustes.demo
            ? setPregunta({ titulo: '¿Cargar la demostración?', texto: 'Tus suscripciones se sustituirán por las de ejemplo. Podrás deshacerlo justo después; aun así, conviene exportar antes una copia.', acciones: [{ texto: 'Cargar la demostración', hacer: () => sustituir(cargarDemo, 'Demostración cargada') }] })
            : sustituir(cargarDemo, 'Demostración cargada')}
        />
        <Fila
          icono={<RotateCcw size={18} />} titulo="Empezar desde cero" detalle="Borra todas las suscripciones" disabled={!subs.length}
          onClick={() => setPregunta({ titulo: '¿Empezar desde cero?', texto: ajustes.demo ? 'Se borrarán los datos de demostración.' : `Se borrarán tus ${subs.length} suscripciones de este dispositivo.`, acciones: [{ texto: 'Borrar todo', tono: 'peligro', hacer: () => sustituir(empezarDeCero, 'Listo para empezar') }] })}
        />
      </Seccion>

      <Seccion titulo="Privacidad">
        <p className="text-[0.9375rem] text-tinta-2">
          Tus datos se guardan solo en este dispositivo. Sin cuenta, sin banco y sin rastreadores. Los cargos son previsiones según la fecha de renovación: la app no sabe si se han cobrado.
        </p>
        {!guardando && <p role="alert" className="mt-2 font-medium text-acento-tinta">Este navegador no permite guardar datos ahora mismo. Exporta una copia antes de cerrar.</p>}
        <p className="mt-3 text-sm text-tinta-2">Los logotipos pertenecen a sus respectivas marcas. Esta app no está afiliada a ninguna de ellas. Parte de los iconos proceden de selfh.st/icons (CC BY 4.0).</p>
      </Seccion>
    </PanelInferior>
  );
}
