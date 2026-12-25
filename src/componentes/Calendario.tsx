import { animate, motion, useMotionValue, useReducedMotion, type AnimationPlaybackControls, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ANIO_MAX, ANIO_MIN, deIndice, indiceMes, mayuscula, nombreMes } from '../dominio/fechas';
import type { Fecha } from '../dominio/tipos';
import { datos } from '../estado/datos';
import { abrir, irAMes, ui } from '../estado/ui';
import { Hoja } from './Hoja';

const LEVANTADA = 104;
const MIN = indiceMes(ANIO_MIN, 1);
const MAX = indiceMes(ANIO_MAX, 12);
interface Giro { de: number; a: number }

const abrirDia = (fecha: Fecha) => abrir({ tipo: 'dia', fecha });

/**
 * El mes visible lo decide el estado global; este componente solo escenifica el cambio.
 * Al avanzar, la hoja actual se levanta sobre la espiral y descubre la siguiente;
 * al retroceder, la anterior vuelve a caer. El gesto mueve esa misma hoja con el dedo.
 */
export function Calendario() {
  const mes = ui.usar((s) => s.mes);
  const subs = datos.usar((s) => s.suscripciones);
  const hoy = datos.usar((s) => s.hoy);
  const quieto = useReducedMotion();
  const caja = useRef<HTMLDivElement>(null);
  const hojas = useRef(new Map<number, HTMLDivElement>());
  const [ancho, setAncho] = useState(false);
  const [giro, setGiro] = useState<Giro | null>(null);
  const angulo = useMotionValue(0);
  const visible = useRef(mes);
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const gesto = useRef<{ dir: 0 | 1 | -1; soltado: boolean; destino: number } | null>(null);
  const arrastrado = useRef(false);

  useLayoutEffect(() => {
    const el = caja.current!;
    const ro = new ResizeObserver(() => setAncho(el.clientWidth >= 540));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const girar = useCallback((hasta: number, alTerminar?: () => void) => {
    anim.current?.stop();
    const a = animate(angulo, hasta, { duration: 0.24 + 0.26 * (Math.abs(hasta - angulo.get()) / LEVANTADA), ease: hasta > 0 ? [0.5, 0, 0.6, 1] : [0.2, 0.75, 0.3, 1] });
    anim.current = a;
    void a.then(() => {
      if (anim.current !== a) return;
      anim.current = null;
      setGiro(null);
      alTerminar?.();
    });
  }, [angulo]);

  useLayoutEffect(() => {
    const antes = visible.current;
    if (mes === antes) return;
    visible.current = mes;
    const dir = mes > antes ? 1 : -1;
    const sigueGesto = gesto.current?.soltado && gesto.current.destino === mes;
    gesto.current = null;
    if (quieto) {
      anim.current?.stop();
      anim.current = null;
      setGiro(null);
      return;
    }
    if (!sigueGesto) {
      anim.current?.stop();
      angulo.set(dir > 0 ? 0 : LEVANTADA);
      setGiro({ de: antes, a: mes });
    }
    girar(dir > 0 ? LEVANTADA : 0);
  }, [mes, quieto, angulo, girar]);

  const adelante = giro ? giro.a > giro.de : true;
  const abajo = giro ? (adelante ? giro.a : giro.de) : mes;
  const arriba = giro ? (adelante ? giro.de : giro.a) : null;

  // Se escribe directamente en el DOM: ni un render de React por fotograma.
  useLayoutEffect(() => {
    const el = arriba === null ? undefined : hojas.current.get(arriba);
    if (!el) return;
    const sombra = el.querySelector<HTMLElement>('.penumbra');
    const base = hojas.current.get(abajo)?.querySelector<HTMLElement>('.penumbra');
    const pintar = (g: number) => {
      el.style.transform = `perspective(2200px) rotateX(${g}deg)`;
      el.style.opacity = String(g > 72 ? Math.max(0, 1 - (g - 72) / 26) : 1);
      if (sombra) sombra.style.opacity = String(Math.min(1, g / 90) * 0.55);
      if (base) base.style.opacity = String(Math.max(0, 1 - g / 75) * 0.28);
    };
    el.style.willChange = 'transform, opacity';
    pintar(angulo.get());
    const parar = angulo.on('change', pintar);
    return () => {
      parar();
      el.style.cssText = '';
      if (sombra) sombra.style.opacity = '';
      if (base) base.style.opacity = '';
    };
  }, [arriba, abajo, angulo]);

  const mover = (_: unknown, info: PanInfo) => {
    const { x, y } = info.offset;
    if (!gesto.current) {
      if (Math.abs(x) < 9 || Math.abs(x) < Math.abs(y)) return;
      const dir = x < 0 ? 1 : -1;
      const destino = mes + dir;
      arrastrado.current = true;
      if (destino < MIN || destino > MAX) return;
      gesto.current = { dir, soltado: false, destino };
      if (quieto) return;
      anim.current?.stop();
      anim.current = null;
      angulo.set(dir > 0 ? 0 : LEVANTADA);
      setGiro({ de: mes, a: destino });
    }
    const g = gesto.current;
    const p = Math.min(1, Math.max(0, (-x * g.dir - 9) / ((caja.current?.clientWidth ?? 340) * 0.9)));
    angulo.set(g.dir > 0 ? p * 80 : LEVANTADA - p * 88);
  };
  const soltar = (_: unknown, info: PanInfo) => {
    const g = gesto.current;
    setTimeout(() => (arrastrado.current = false), 60);
    if (!g) return;
    const recorrido = -info.offset.x * g.dir;
    const impulso = -info.velocity.x * g.dir;
    if ((recorrido > (caja.current?.clientWidth ?? 340) * 0.24 && impulso > -200) || (recorrido > 18 && impulso > 380)) {
      g.soltado = true;
      irAMes(g.destino);
    } else {
      gesto.current = null;
      if (!quieto) girar(g.dir > 0 ? 0 : LEVANTADA);
    }
  };

  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if (ui.leer().paneles.length || (e.target as HTMLElement).closest?.('input, textarea')) return;
      if (e.key === 'PageDown') { e.preventDefault(); irAMes(ui.leer().mes + 1); }
      if (e.key === 'PageUp') { e.preventDefault(); irAMes(ui.leer().mes - 1); }
    };
    addEventListener('keydown', teclas);
    return () => removeEventListener('keydown', teclas);
  }, []);

  const { a } = deIndice(mes);
  const flecha = 'pulsa grid size-11 place-items-center rounded-full text-tinta hover:bg-relleno disabled:opacity-25';
  return (
    <motion.div
      ref={caja}
      className="calendario [--alto:clamp(412px,114vw,470px)] sm:[--alto:560px] lg:[--alto:clamp(540px,calc(100dvh-172px),680px)]"
      onPan={mover}
      onPanEnd={soltar}
      onClickCapture={(e) => arrastrado.current && e.stopPropagation()}
    >
      <div className="hojas">
        <div className="pila pila-2" />
        <div className="pila pila-1" />
        {(arriba === null ? [abajo] : [abajo, arriba]).map((i) => (
          <div
            key={i}
            ref={(el) => { if (el) hojas.current.set(i, el); else hojas.current.delete(i); }}
            className="hoja"
            inert={i !== mes || undefined}
          >
            <Hoja indice={i} subs={subs} hoy={hoy} ancho={ancho} alPulsar={abrirDia} />
          </div>
        ))}
      </div>
      <div className="espiral" />
      {/* Los controles no giran con la hoja: siempre quedan bajo el dedo. */}
      <div className="pointer-events-none absolute inset-x-2 top-12 z-[2] flex h-11 items-center justify-between lg:inset-x-5 lg:h-14 [&>*]:pointer-events-auto">
        <button type="button" className={flecha} aria-label="Mes anterior" disabled={mes <= MIN} onClick={() => irAMes(mes - 1)}><ChevronLeft size={22} /></button>
        <button
          type="button"
          className="pulsa h-11 w-[13.5rem] rounded-xl hover:bg-relleno lg:w-[18rem]"
          aria-label={`${mayuscula(nombreMes(mes))} de ${a}. Elegir mes y año`}
          aria-haspopup="dialog"
          onClick={() => abrir({ tipo: 'mes' })}
        />
        <button type="button" className={flecha} aria-label="Mes siguiente" disabled={mes >= MAX} onClick={() => irAMes(mes + 1)}><ChevronRight size={22} /></button>
      </div>
    </motion.div>
  );
}
