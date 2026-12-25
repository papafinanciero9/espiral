import {
  BookOpen, Briefcase, Car, Dumbbell, Gamepad2, HeartPulse, House, Music, Newspaper, PawPrint, ShieldCheck, Smartphone, Tv, Wifi, Zap,
  type LucideIcon,
} from 'lucide-react';

export const SIMBOLOS: Record<string, { nombre: string; Icono: LucideIcon }> = {
  gimnasio: { nombre: 'Gimnasio', Icono: Dumbbell },
  movil: { nombre: 'Móvil', Icono: Smartphone },
  internet: { nombre: 'Internet', Icono: Wifi },
  hogar: { nombre: 'Hogar', Icono: House },
  luz: { nombre: 'Energía', Icono: Zap },
  seguro: { nombre: 'Seguro', Icono: ShieldCheck },
  coche: { nombre: 'Coche', Icono: Car },
  salud: { nombre: 'Salud', Icono: HeartPulse },
  prensa: { nombre: 'Prensa', Icono: Newspaper },
  libros: { nombre: 'Libros', Icono: BookOpen },
  tele: { nombre: 'Televisión', Icono: Tv },
  musica: { nombre: 'Música', Icono: Music },
  juegos: { nombre: 'Juegos', Icono: Gamepad2 },
  trabajo: { nombre: 'Trabajo', Icono: Briefcase },
  mascota: { nombre: 'Mascota', Icono: PawPrint },
};
export const esSimbolo = (id: string) => Object.hasOwn(SIMBOLOS, id);
