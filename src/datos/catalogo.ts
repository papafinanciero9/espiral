import type { Categoria, Icono } from '../dominio/tipos';

export interface Servicio {
  id: string;
  nombre: string;
  alias: string[];
  /** Color corporativo: marcas del minicalendario y color identificativo. */
  color: string;
  /** Fondo del icono, como en su app oficial. */
  fondo: string;
  /** Tamaño del logotipo dentro del icono (0–1; >1 a sangre). */
  escala: number;
  categoria: Categoria;
}

const s = (id: string, nombre: string, color: string, fondo: string, escala: number, categoria: Categoria, ...alias: string[]): Servicio =>
  ({ id, nombre, color, fondo, escala, categoria, alias });

export const CATALOGO: readonly Servicio[] = [
  s('netflix', 'Netflix', '#E50914', '#0B0B0B', 0.64, 'video'),
  s('spotify', 'Spotify', '#1DB954', '#121212', 0.68, 'musica', 'spotify premium', 'spotify familiar', 'spotify duo'),
  s('amazonprime', 'Amazon Prime', '#1A98FF', '#1399FF', 0.8, 'video', 'prime', 'prime video', 'amazon', 'amazon prime video'),
  s('disneyplus', 'Disney+', '#0E47BA', '#0B1E5B', 0.86, 'video', 'disney', 'disney plus'),
  s('hbomax', 'HBO Max', '#5A2BD6', '#0A0A0A', 0.7, 'video', 'hbo', 'max'),
  s('youtube', 'YouTube Premium', '#FF0000', '#FFFFFF', 0.72, 'video', 'youtube', 'yt premium', 'youtube music'),
  s('applemusic', 'Apple Music', '#FA2D48', '#FA2D48', 1.04, 'musica'),
  s('icloud', 'iCloud+', '#3E9BF7', '#FFFFFF', 0.76, 'nube', 'icloud', 'icloud plus', 'apple icloud'),
  s('googleone', 'Google One', '#F4B400', '#FFFFFF', 0.62, 'nube', 'google drive', 'google 1'),
  s('chatgpt', 'ChatGPT', '#10A37F', '#FFFFFF', 0.64, 'ia', 'chat gpt', 'openai', 'chatgpt plus'),
  s('claude', 'Claude', '#D97757', '#D97757', 0.64, 'ia', 'anthropic', 'claude pro', 'claude max'),
  s('microsoft365', 'Microsoft 365', '#2F6FDE', '#FFFFFF', 0.72, 'trabajo', 'office', 'office 365', 'microsoft office', 'microsoft'),
  s('adobe', 'Adobe', '#EB1000', '#EB1000', 0.54, 'trabajo', 'adobe creative cloud', 'creative cloud', 'photoshop', 'lightroom'),
  s('playstation', 'PlayStation Plus', '#0070D1', '#0064C8', 0.7, 'juegos', 'playstation', 'ps plus', 'psn', 'ps+'),
  s('xboxgamepass', 'Xbox Game Pass', '#107C10', '#107C10', 1.02, 'juegos', 'xbox', 'game pass'),
  s('dazn', 'DAZN', '#59636B', '#0C161C', 0.6, 'video'),
  s('movistar', 'Movistar+', '#019DF4', '#019DF4', 0.74, 'video', 'movistar', 'movistar plus'),
  s('canva', 'Canva', '#00B8C4', '#00C4CC', 1.12, 'trabajo', 'canva pro'),
  s('appletv', 'Apple TV+', '#7A7A80', '#0A0A0A', 0.68, 'video', 'apple tv', 'apple tv plus'),
  s('skyshowtime', 'SkyShowtime', '#7B3FF2', '#150A2E', 0.84, 'video', 'sky showtime', 'sky'),
  s('crunchyroll', 'Crunchyroll', '#F47521', '#F47521', 0.66, 'video'),
  s('paramount', 'Paramount+', '#0064FF', '#0064FF', 0.72, 'video', 'paramount', 'paramount plus'),
  s('audible', 'Audible', '#F8991C', '#FFFFFF', 0.72, 'musica'),
  s('nintendo', 'Nintendo Switch Online', '#E60012', '#E60012', 0.62, 'juegos', 'nintendo', 'nintendo switch', 'switch online'),
  s('dropbox', 'Dropbox', '#0061FF', '#FFFFFF', 0.64, 'nube'),
  s('notion', 'Notion', '#57534E', '#FFFFFF', 0.64, 'trabajo'),
  s('gemini', 'Google AI Pro', '#4285F4', '#FFFFFF', 0.68, 'ia', 'gemini', 'google gemini', 'gemini advanced'),
  s('perplexity', 'Perplexity', '#1F8A9B', '#FFFFFF', 0.66, 'ia', 'perplexity pro'),
  s('duolingo', 'Duolingo', '#58CC02', '#58CC02', 1.02, 'otros', 'duolingo plus', 'super duolingo'),
  s('strava', 'Strava', '#FC4C02', '#FC4C02', 0.6, 'otros'),
  s('x', 'X Premium', '#57534E', '#000000', 0.56, 'otros', 'x', 'twitter', 'twitter premium'),
  s('revolut', 'Revolut', '#3B5BDB', '#191C1F', 0.58, 'otros', 'revolut premium', 'revolut metal', 'revolut ultra', 'revolut plus'),
  s('digi', 'Digi', '#002BFF', '#002BFF', 0.57, 'otros', 'digi movil', 'digi mobil', 'digimobil'),
  s('repsol', 'Repsol', '#FF8A00', '#FFFFFF', 0.82, 'otros', 'repsol klin', 'waylet', 'klin'),
  s('costco', 'Costco', '#E31837', '#FFFFFF', 0.7, 'otros'),
  s('imou', 'Imou', '#E89313', '#FFFFFF', 0.86, 'otros', 'imou seguridad', 'imou life'),
  s('wikiloc', 'Wikiloc', '#4C8C2B', '#FFFFFF', 1.02, 'otros', 'wikiloc premium'),
  s('rungap', 'RunGap', '#BC2824', '#BC2824', 1.02, 'otros'),
  s('aecc', 'Contra el Cáncer', '#2DC84D', '#FFFFFF', 0.78, 'otros', 'aecc', 'asociacion española contra el cancer'),
  s('duplecast', 'Duplecast', '#4B4A8F', '#FFFFFF', 0.94, 'video', 'duplecast iptv'),
  s('tresymas', '3 y más', '#5FB346', '#FFFFFF', 0.8, 'otros', '3ymas', 'familias numerosas', 'familias numerosas de aragon'),
  s('papafinanciero', 'Papá Financiero', '#1F4E79', '#FDFDFD', 1.02, 'trabajo'),
  s('linkedin', 'LinkedIn Premium', '#0A66C2', '#0A66C2', 1.02, 'trabajo', 'linkedin'),
];

const porId = new Map(CATALOGO.map((x) => [x.id, x]));
export const servicio = (id: string) => porId.get(id);
export const servicioDeIcono = (icono: Icono) => (icono.startsWith('marca:') ? porId.get(icono.slice(6)) : undefined);

export const normalizar = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

const claves = CATALOGO.flatMap((x) => [x.nombre, ...x.alias].map((k) => ({ clave: normalizar(k), servicio: x })))
  .sort((x, y) => y.clave.length - x.clave.length);

/** Reconoce un servicio por el nombre escrito: exacto o seguido de otra palabra («Netflix familia»). */
export function reconocer(nombre: string): Servicio | undefined {
  const n = normalizar(nombre);
  if (!n) return undefined;
  return (claves.find((c) => c.clave === n) ?? claves.find((c) => c.clave.length >= 4 && n.startsWith(`${c.clave} `)))?.servicio;
}

export function buscarServicios(texto: string): Servicio[] {
  const n = normalizar(texto);
  if (!n) return [...CATALOGO];
  const nota = (x: Servicio) => {
    const ks = [x.nombre, ...x.alias].map(normalizar);
    if (ks.some((k) => k.startsWith(n))) return 0;
    return ks.some((k) => k.includes(n)) ? 1 : 2;
  };
  return CATALOGO.map((x) => ({ x, p: nota(x) })).filter((y) => y.p < 2).sort((p, q) => p.p - q.p).map((y) => y.x);
}

export const CATEGORIAS: Record<Categoria, string> = {
  video: 'Vídeo y deporte',
  musica: 'Música y audio',
  juegos: 'Videojuegos',
  ia: 'Inteligencia artificial',
  trabajo: 'Trabajo y creación',
  nube: 'Nube',
  otros: 'Otros',
};

/** Paleta para las iniciales y símbolos: tonos medios que admiten texto blanco. */
export const COLORES = [
  '#C2402B', '#B4622A', '#8F7420', '#4F7D3A', '#2B7F74', '#2C6FA8', '#4A5BB5', '#7A4FA3', '#B0457A', '#5B5650',
] as const;
