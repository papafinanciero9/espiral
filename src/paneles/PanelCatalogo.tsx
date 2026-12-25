import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Logo } from '../componentes/Logo';
import { PanelInferior } from '../componentes/PanelInferior';
import { buscarServicios } from '../datos/catalogo';
import { abrir } from '../estado/ui';
import type { PropsPanel } from './Paneles';

export function PanelCatalogo({ dia, mes, ...p }: PropsPanel & { dia?: number | undefined; mes?: number | undefined }) {
  const [texto, setTexto] = useState('');
  const lista = useMemo(() => buscarServicios(texto), [texto]);
  const fecha = { ...(dia && { dia }), ...(mes && { mes }) };
  const propia = () => abrir({ tipo: 'formulario', nombre: texto.trim(), ...fecha });
  return (
    <PanelInferior
      {...p}
      titulo="Nueva suscripción"
      cabecera={
        <label className="mb-2 flex h-12 items-center gap-2.5 rounded-2xl bg-relleno px-4 focus-within:outline-2 focus-within:outline-acento">
          <Search size={18} className="shrink-0 text-tinta-2" />
          <input
            type="search" value={texto} placeholder="Busca o escribe un nombre" aria-label="Buscar servicio" autoComplete="off" enterKeyHint="go"
            className="h-full min-w-0 flex-1 bg-transparent outline-none! placeholder:text-tinta-2 [&::-webkit-search-cancel-button]:hidden"
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || !texto.trim()) return;
              if (lista[0]) abrir({ tipo: 'formulario', servicio: lista[0].id, ...fecha });
              else propia();
            }}
          />
        </label>
      }
    >
      <button type="button" className="pulsa flex min-h-[60px] w-full items-center gap-3.5 rounded-2xl text-left" onClick={propia}>
        <span className="grid size-[46px] shrink-0 place-items-center rounded-[13px] bg-relleno"><Plus size={21} strokeWidth={2.3} /></span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{texto.trim() ? `Añadir «${texto.trim()}»` : 'Otra suscripción'}</span>
          <span className="block text-sm text-tinta-2">Con tu propio nombre, icono y color</span>
        </span>
      </button>
      <ul className="mt-4 grid min-h-[300px] grid-cols-3 content-start gap-x-2 gap-y-4 min-[380px]:grid-cols-4">
        {lista.map((s) => (
          <li key={s.id}>
            <button type="button" className="pulsa flex w-full flex-col items-center gap-1.5 rounded-2xl pt-1" onClick={() => abrir({ tipo: 'formulario', servicio: s.id, ...fecha })}>
              <Logo icono={`marca:${s.id}`} nombre={s.nombre} color={s.color} tam={58} />
              <span className="line-clamp-2 min-h-[2.3em] text-center text-[0.8125rem] leading-[1.15] font-medium">{s.nombre}</span>
            </button>
          </li>
        ))}
      </ul>
    </PanelInferior>
  );
}
