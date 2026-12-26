import { Pencil, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { Boton } from '../componentes/basicos';
import { ImporteYCuenta } from '../componentes/Cuenta';
import { Logo } from '../componentes/Logo';
import { PanelInferior } from '../componentes/PanelInferior';
import { cargosDelMes, totalDe } from '../dominio/cargos';
import { euros } from '../dominio/dinero';
import { fechaLarga, indiceMes, mayuscula, relativo } from '../dominio/fechas';
import type { Fecha } from '../dominio/tipos';
import { datos } from '../estado/datos';
import { abrir } from '../estado/ui';
import type { PropsPanel } from './Paneles';

export function PanelDia({ fecha, ...p }: PropsPanel & { fecha: Fecha }) {
  const subs = datos.usar((s) => s.suscripciones);
  const hoy = datos.usar((s) => s.hoy);
  const cargos = useMemo(() => cargosDelMes(subs, indiceMes(fecha.a, fecha.m)).filter((c) => c.fecha.d === fecha.d), [subs, fecha]);
  const alta = () => abrir({ tipo: 'catalogo', dia: fecha.d, mes: fecha.m });
  return (
    <PanelInferior {...p} titulo={mayuscula(fechaLarga(fecha))}>
      <p className="-mt-2 text-center text-[0.9375rem] text-tinta-2">{relativo(hoy, fecha)}{fecha.a !== hoy.a && ` · ${fecha.a}`}</p>
      {cargos.length === 0 ? (
        <p className="py-8 text-center text-tinta-2">No se renueva ninguna suscripción este día.</p>
      ) : (
        <>
          <p className="mt-4 text-center text-5xl font-bold tracking-[-0.045em]">{euros(totalDe(cargos))}</p>
          <p className="mt-1 text-center text-[0.9375rem] text-tinta-2">{cargos.length === 1 ? '1 renovación' : `${cargos.length} renovaciones`}</p>
          <ul className="mt-5 mb-5">
            {cargos.map(({ sub }, i) => (
              <li key={sub.id}>
                <button type="button" aria-label={`Editar ${sub.nombre}, ${euros(sub.centimos)}`} className="flex w-full items-center gap-3.5 text-left active:opacity-60" onClick={() => abrir({ tipo: 'formulario', sub })}>
                  <Logo icono={sub.icono} nombre={sub.nombre} color={sub.color} tam={44} />
                  <span className={`flex min-h-[68px] min-w-0 flex-1 items-center gap-3 ${i < cargos.length - 1 ? 'border-b border-linea' : ''}`}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{sub.nombre}</span>
                      <span className="block text-sm text-tinta-2">{sub.periodo === 'anual' ? 'Pago anual' : 'Pago mensual'}</span>
                    </span>
                    <ImporteYCuenta sub={sub} />
                    <Pencil size={16} className="text-tinta-2" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <Boton tono="suave" className="w-full" onClick={alta}><Plus size={19} strokeWidth={2.4} /> Añadir el día {fecha.d}</Boton>
    </PanelInferior>
  );
}
