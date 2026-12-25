import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Boton } from '../componentes/basicos';
import { PanelInferior } from '../componentes/PanelInferior';
import { cargosDelMes, totalDe } from '../dominio/cargos';
import { euros, eurosRedondos, sumar } from '../dominio/dinero';
import { ANIO_MAX, ANIO_MIN, deIndice, indiceMes, mayuscula, MESES } from '../dominio/fechas';
import { datos } from '../estado/datos';
import { cerrar, irAMes, ui } from '../estado/ui';
import type { PropsPanel } from './Paneles';

export function PanelMes(p: PropsPanel) {
  const mes = ui.usar((s) => s.mes);
  const hoy = datos.usar((s) => s.hoy);
  const subs = datos.usar((s) => s.suscripciones);
  const [a, setA] = useState(deIndice(mes).a);
  const totales = useMemo(() => MESES.map((_, i) => totalDe(cargosDelMes(subs, indiceMes(a, i + 1)))), [subs, a]);
  const ir = (i: number) => { cerrar(); irAMes(i); };
  const flecha = 'pulsa grid size-11 place-items-center rounded-full hover:bg-relleno disabled:opacity-25';
  return (
    <PanelInferior {...p} titulo="Ir a un mes">
      <div className="flex items-center justify-between">
        <button type="button" className={flecha} aria-label="Año anterior" disabled={a <= ANIO_MIN} onClick={() => setA(a - 1)}><ChevronLeft size={22} /></button>
        <p className="text-center" aria-live="polite">
          <span className="block text-[1.75rem] leading-tight font-bold tracking-[-0.03em]">{a}</span>
          <span className="text-sm text-tinta-2">{euros(sumar(totales))} previstos</span>
        </p>
        <button type="button" className={flecha} aria-label="Año siguiente" disabled={a >= ANIO_MAX} onClick={() => setA(a + 1)}><ChevronRight size={22} /></button>
      </div>
      <div className="my-4 grid grid-cols-3 gap-2">
        {MESES.map((n, i) => {
          const indice = indiceMes(a, i + 1);
          const elegido = indice === mes;
          const esHoy = indice === indiceMes(hoy.a, hoy.m);
          return (
            <button
              key={n}
              type="button"
              aria-current={elegido ? 'true' : undefined}
              className={`pulsa min-h-[62px] rounded-2xl ${elegido ? 'bg-tinta text-papel' : 'hover:bg-relleno'}`}
              onClick={() => ir(indice)}
            >
              <span className={`block font-semibold ${esHoy && !elegido ? 'text-acento-tinta' : ''}`}>{mayuscula(n)}</span>
              <span className={`block text-[0.8125rem] ${elegido ? 'opacity-75' : 'text-tinta-2'}`}>{eurosRedondos(totales[i]!)}</span>
            </button>
          );
        })}
      </div>
      <Boton tono="suave" className="w-full" onClick={() => ir(indiceMes(hoy.a, hoy.m))}>Volver a hoy</Boton>
    </PanelInferior>
  );
}
