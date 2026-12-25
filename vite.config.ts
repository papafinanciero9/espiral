import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => {
  const unico = mode === 'unico';
  return {
    // Rutas relativas: funciona en la raíz de un dominio o en una subcarpeta.
    base: './',
    define: { __UNICO__: JSON.stringify(unico) },
    build: {
      target: ['es2022', 'safari16.4', 'chrome111'],
      outDir: unico ? 'dist-unico' : mode === 'pages' ? 'docs' : 'dist',
      emptyOutDir: true,
      ...(!unico && { rollupOptions: { input: ['index.html', 'widget.html'] } }),
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        disable: unico,
        registerType: 'prompt',
        includeAssets: ['icono.svg', 'apple-touch-icon.png'],
        workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], cleanupOutdatedCaches: true, ignoreURLParametersMatching: [/^accion$/, /^tamano$/] },
        manifest: {
          name: 'Suscripciones · Calendario de pagos',
          short_name: 'Suscripciones',
          description: 'Qué se cobra, cuándo y cuánto te queda por pagar este mes.',
          lang: 'es-ES',
          id: './',
          start_url: './',
          scope: './',
          display: 'standalone',
          background_color: '#efece7',
          theme_color: '#efece7',
          categories: ['finance', 'productivity'],
          icons: [
            { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icono-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            { name: 'Añadir suscripción', url: './?accion=nueva' },
            { name: 'Estadísticas', url: './#estadisticas' },
          ],
        },
      }),
      unico && viteSingleFile(),
    ],
  };
});
