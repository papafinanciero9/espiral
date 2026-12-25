import { memo } from 'react';
import { servicioDeIcono } from '../datos/catalogo';
import { SIMBOLOS } from '../datos/simbolos';
import type { Icono } from '../dominio/tipos';

const archivos = import.meta.glob<string>('../assets/logos/*.{svg,png}', { eager: true, query: '?url', import: 'default' });
const url = (id: string) => archivos[`../assets/logos/${id}.svg`] ?? archivos[`../assets/logos/${id}.png`];

interface Props {
  icono: Icono;
  nombre: string;
  color: string;
  /** Número en píxeles o cualquier medida CSS. */
  tam: number | string;
}

/** Icono tipo app: logotipo oficial, símbolo o inicial. Siempre decorativo: el nombre va al lado o en la etiqueta. */
export const Logo = memo(function Logo({ icono, nombre, color, tam }: Props) {
  const t = typeof tam === 'number' ? `${tam}px` : tam;
  const base = { width: t, height: t, borderRadius: `calc(${t} * 0.27)` };
  const marca = servicioDeIcono(icono);
  const src = marca && url(marca.id);
  const anillo = 'inset 0 0 0 1px rgb(0 0 0 / 0.09), 0 1px 2px rgb(40 28 10 / 0.12)';
  if (marca && src)
    return (
      <span aria-hidden className="relative grid shrink-0 place-items-center overflow-hidden" style={{ ...base, background: marca.fondo }}>
        <img src={src} alt="" draggable={false} style={{ width: `${marca.escala * 100}%`, height: `${marca.escala * 100}%`, maxWidth: 'none', objectFit: 'contain' }} />
        <span className="absolute inset-0" style={{ borderRadius: 'inherit', boxShadow: anillo }} />
      </span>
    );
  const Simbolo = icono.startsWith('simbolo:') ? SIMBOLOS[icono.slice(8)]?.Icono : undefined;
  return (
    <span aria-hidden className="grid shrink-0 place-items-center text-white" style={{ ...base, background: color, boxShadow: anillo }}>
      {Simbolo ? (
        <Simbolo style={{ width: '58%', height: '58%' }} strokeWidth={2.1} />
      ) : (
        <span style={{ fontSize: `calc(${t} * 0.5)`, fontWeight: 650, lineHeight: 1 }}>{([...nombre.trim()][0] ?? '?').toUpperCase()}</span>
      )}
    </span>
  );
});
