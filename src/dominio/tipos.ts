/** Fecha de calendario sin hora ni zona horaria: evita los saltos por UTC o cambio de hora. */
export interface Fecha {
  a: number;
  /** 1–12 */
  m: number;
  d: number;
}

export type Periodo = 'mensual' | 'anual';

export type Categoria = 'video' | 'musica' | 'juegos' | 'ia' | 'trabajo' | 'nube' | 'otros';

/** En qué cuenta bancaria se cobra. Solo informativo. */
export type Cuenta = 'personal' | 'comun';

/** `marca:<id>`, `simbolo:<id>` o `inicial`. */
export type Icono = `marca:${string}` | `simbolo:${string}` | 'inicial';

export interface Suscripcion {
  id: string;
  nombre: string;
  /** Importe siempre en céntimos enteros. */
  centimos: number;
  /** Día elegido por el usuario (1–31). Se conserva aunque el mes sea más corto. */
  dia: number;
  periodo: Periodo;
  /** Solo en las anuales (1–12). */
  mes: number | null;
  /** Solo en las anuales: antes de este año no se cobra (p. ej., varios años ya pagados). */
  primerAnio?: number;
  cuenta?: Cuenta;
  icono: Icono;
  color: string;
  categoria: Categoria;
  pausada: boolean;
  creada: number;
}

export type Tema = 'auto' | 'claro' | 'oscuro';
export type TamanoWidget = 'pequeno' | 'mediano' | 'grande';
export type DisenoWidget = 'papel' | 'liso' | 'rojo';

export interface Ajustes {
  tema: Tema;
  /** Ha pasado ya por la bienvenida. */
  iniciado: boolean;
  /** Los datos actuales son los de demostración. */
  demo: boolean;
  widget: { tamano: TamanoWidget; diseno: DisenoWidget; apariencia: Tema };
}

export interface Cargo {
  sub: Suscripcion;
  fecha: Fecha;
}
