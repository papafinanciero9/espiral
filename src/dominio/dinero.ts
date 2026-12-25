const formato = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  useGrouping: 'always' as unknown as boolean,
});
const formatoEntero = new Intl.NumberFormat('es-ES', { useGrouping: 'always' as unknown as boolean, maximumFractionDigits: 0 });

export const euros = (centimos: number) => formato.format(centimos / 100);
/** Para ejes y espacios mínimos: «128 €». */
export const eurosRedondos = (centimos: number) => `${formatoEntero.format(Math.round(centimos / 100))}\u00a0€`;
export const partes = (centimos: number) => {
  const [entero = '0', decimal = '00'] = euros(centimos).replace(/[^\d.,-]/g, '').split(',');
  return { entero, decimal };
};
export const aTexto = (centimos: number) =>
  `${Math.floor(centimos / 100)},${String(centimos % 100).padStart(2, '0')}`;

export const IMPORTE_MAX = 9_999_999;

/** Interpreta lo que se escribe («13,99», «13.99», «1.234,5», «12 €») sin pasar por coma flotante. */
export function leerImporte(texto: string): number | null {
  let t = texto.replace(/[\s\u00a0€]/g, '');
  if (!/^\d[\d.,]*$|^[.,]\d+$/.test(t)) return null;
  const coma = t.lastIndexOf(',');
  const punto = t.lastIndexOf('.');
  if (coma >= 0) {
    if (t.indexOf(',') !== coma || punto > coma) return null;
    if (punto >= 0 && !/^\d{1,3}(\.\d{3})+$/.test(t.slice(0, coma))) return null;
    t = t.replaceAll('.', '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replaceAll('.', '');
  }
  const m = /^(\d*)(?:\.(\d{0,2}))?$/.exec(t);
  if (!m) return null;
  return Number(m[1] || '0') * 100 + Number((m[2] ?? '').padEnd(2, '0'));
}

export const sumar = (xs: readonly number[]) => xs.reduce((s, x) => s + x, 0);
