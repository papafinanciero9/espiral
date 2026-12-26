import { User, Users } from 'lucide-react';
import { euros } from '../dominio/dinero';
import { porCuenta } from '../dominio/cargos';
import type { Cuenta as TCuenta, Suscripcion } from '../dominio/tipos';

export const CUENTAS: Record<TCuenta, string> = { personal: 'Personal', comun: 'Común' };
const ICONOS = { personal: User, comun: Users };

/** Importe con la cuenta en la que se cobra debajo, si se ha indicado. */
export function ImporteYCuenta({ sub }: { sub: Suscripcion }) {
  return (
    <span className="shrink-0 text-right">
      <span className="cifras block font-semibold">{euros(sub.centimos)}</span>
      {sub.cuenta && <EtiquetaCuenta cuenta={sub.cuenta} />}
    </span>
  );
}

export function EtiquetaCuenta({ cuenta }: { cuenta: TCuenta }) {
  const Icono = ICONOS[cuenta];
  return <span className="flex items-center justify-end gap-1 text-[0.8125rem] text-tinta-2"><span className="sr-only">Cuenta </span><Icono size={13} strokeWidth={2.2} aria-hidden /> {CUENTAS[cuenta]}</span>;
}

/** Cuánto sale de cada cuenta. No aparece si ninguna suscripción la tiene indicada. */
export function RepartoCuentas({ partes }: { partes: ReturnType<typeof porCuenta> }) {
  if (!partes.some((p) => p.cuenta)) return null;
  return (
    <dl className="mt-3 flex divide-x divide-linea rounded-2xl bg-relleno py-2.5">
      {partes.map(({ cuenta, centimos }) => {
        const Icono = cuenta && ICONOS[cuenta];
        return (
          <div key={cuenta ?? 'sin'} className="min-w-0 flex-1 px-4">
            <dt className="flex items-center gap-1.5 truncate text-[0.8125rem] text-tinta-2">{Icono && <Icono size={14} strokeWidth={2.2} aria-hidden />}{cuenta ? CUENTAS[cuenta] : 'Sin indicar'}</dt>
            <dd className="cifras font-semibold">{euros(centimos)}</dd>
          </div>
        );
      })}
    </dl>
  );
}
