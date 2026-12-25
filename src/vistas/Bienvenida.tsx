import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { Boton } from '../componentes/basicos';
import { Hoja } from '../componentes/Hoja';
import { crearDemo } from '../datos/demo';
import { indiceMes } from '../dominio/fechas';
import { cargarDemo, datos, empezarDeCero } from '../estado/datos';

const nada = () => {};
export function Bienvenida() {
  const hoy = datos.usar((s) => s.hoy);
  const demo = useMemo(() => crearDemo(hoy), [hoy]);
  return (
    <motion.main
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="mx-auto grid min-h-dvh max-w-[1080px] items-center gap-x-20 gap-y-7 overflow-hidden px-6 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+1.5rem)] lg:grid-cols-2"
    >
      <motion.div
        aria-hidden inert
        initial={{ opacity: 0, y: 40, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: -2.5 }} transition={{ type: 'spring', stiffness: 90, damping: 17 }}
        className="calendario mx-auto w-full max-w-[330px] [--alto:min(376px,48dvh)] lg:max-w-[440px] lg:[--alto:500px]"
      >
        <div className="hojas">
          <div className="pila pila-2" /><div className="pila pila-1" />
          <div className="hoja"><Hoja indice={indiceMes(hoy.a, hoy.m)} subs={demo} hoy={hoy} ancho={false} alPulsar={nada} /></div>
        </div>
        <div className="espiral" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="text-center lg:text-left">
        <h1 className="text-[clamp(2rem,9vw,3.25rem)] leading-[1.04] font-bold tracking-[-0.045em]">Tus suscripciones, día a día</h1>
        <p className="mx-auto mt-3 max-w-[36ch] text-[1.0625rem] text-tinta-2 lg:mx-0">Qué se cobra, cuándo y cuánto te queda por pagar. Sin cuenta ni banco: todo se guarda en tu dispositivo.</p>
        <div className="mx-auto mt-6 grid max-w-sm gap-2.5 lg:mx-0">
          <Boton onClick={() => void empezarDeCero()}>Empezar desde cero</Boton>
          <Boton tono="suave" onClick={() => void cargarDemo()}>Probar con datos de ejemplo</Boton>
        </div>
      </motion.div>
    </motion.main>
  );
}
