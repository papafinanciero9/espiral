// Genera los PNG de la PWA a partir del mismo dibujo. Uso: node scripts/iconos.mjs (necesita Playwright con Chromium).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const dibujo = (escala) => {
  const puntos = [];
  for (let f = 0; f < 3; f++) for (let c = 0; c < 4; c++) if (!(f === 1 && c === 2)) puntos.push(`<circle cx="${166 + c * 60}" cy="${246 + f * 60}" r="13" fill="#D9D1C5"/>`);
  const aros = [0, 1, 2, 3, 4].map((i) => 160 + i * 48).map((x) => `<rect x="${x - 13}" y="168" width="26" height="20" rx="6" fill="#8F877C"/><rect x="${x - 9.5}" y="104" width="7" height="76" rx="3.5" fill="url(#m)"/><rect x="${x + 2.5}" y="104" width="7" height="76" rx="3.5" fill="url(#m)"/>`).join('');
  return `<defs><linearGradient id="m"><stop offset="0" stop-color="#6E6963"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#77716A"/></linearGradient></defs>
<g transform="translate(256 256) scale(${escala}) translate(-256 -256)"><rect x="112" y="152" width="288" height="272" rx="50" fill="#8E2413" opacity=".55"/><rect x="104" y="136" width="304" height="276" rx="52" fill="#EFE8DD"/><rect x="100" y="128" width="312" height="276" rx="52" fill="#FFFEFB"/>${puntos.join('')}<circle cx="286" cy="306" r="33" fill="#CF3A24"/>${aros}</g>`;
};
const svg = (radio, escala) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${radio}" fill="#CF3A24"/>${dibujo(escala)}</svg>`;
writeFileSync('public/icono.svg', svg(116, 1.08));
const nav = await chromium.launch();
for (const [archivo, tam, radio, escala] of [['icono-192', 192, 116, 1.08], ['icono-512', 512, 116, 1.08], ['icono-maskable-512', 512, 0, 0.86], ['apple-touch-icon', 180, 0, 1.08]]) {
  const p = await nav.newPage({ viewport: { width: tam, height: tam } });
  await p.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg(radio, escala)}`);
  await p.screenshot({ path: `public/${archivo}.png`, omitBackground: true });
}
await nav.close();
