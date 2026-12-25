# Suscripciones

> «Espiral» fue su nombre inicial. Se conserva en la base de datos y en las copias de seguridad para no perder los datos ya guardados.

Calendario de suscripciones: qué se cobra, cuándo y cuánto queda por pagar este mes. PWA sin registro, sin banco y sin servidor; los datos se quedan en el dispositivo.

```bash
npm install
npm run dev        # desarrollo
npm test           # pruebas de cálculo, copias y persistencia
npm run build      # comprueba tipos y genera dist/
npm run preview    # sirve dist/ (necesario para probar la PWA)
```

`dist/` es estático y usa rutas relativas: funciona en la raíz de un dominio o en una subcarpeta. La instalación y el modo sin conexión requieren HTTPS.

`npm run build:pages` genera `docs/`, que es la carpeta que GitHub Pages publica en https://papafinanciero9.github.io/espiral/. Hay que repetirlo y subirla con cada cambio.

Con `npm run preview` en marcha, `node tests/navegador.cjs http://localhost:4173/` recorre la app completa en Chromium (necesita Playwright).

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/dominio` | Fechas, dinero, cargos y estadísticas. TypeScript puro, sin React |
| `src/datos` | IndexedDB, catálogo de servicios, demostración y copias de seguridad |
| `src/estado` | Almacenes, acciones y puente nativo |
| `src/componentes` | Calendario, panel inferior, logotipos, widgets |
| `docs` | Compilación publicada. No se edita a mano |
| `src/vistas`, `src/paneles` | Pantallas y paneles |
| `nativo`, `documentacion` | Widgets de la pantalla de inicio: [cómo integrarlos](documentacion/WIDGETS-NATIVOS.md) |

## Reglas de cálculo

- El dinero se guarda en **céntimos enteros**; el texto se convierte sin pasar por coma flotante.
- Las fechas son `{ año, mes, día }`, sin hora ni zona: no les afectan UTC ni los cambios de hora.
- Una renovación el día 31 se cobra el **último día** de los meses más cortos. El 31 se conserva.
- El pendiente del mes incluye los cargos de **hoy**.
- Todo son previsiones. Los meses pasados se calculan con las suscripciones e importes actuales, no con un histórico.
- Una suscripción en pausa no cuenta en ningún total.

## Añadir un servicio al catálogo

1. Guarda el SVG en `src/assets/logos/<id>.svg`.
2. Añade una línea en `src/datos/catalogo.ts` con nombre, color, fondo, escala, categoría y alias.

## Logotipos

Las marcas pertenecen a sus titulares; antes de comercializar la app conviene revisar las normas de uso de cada una. Los SVG proceden de [selfh.st/icons](https://github.com/selfhst/icons) (CC BY 4.0), [gilbarbara/logos](https://github.com/gilbarbara/logos) (CC0), [CoreUI Brands](https://github.com/coreui/coreui-icons) (CC0), [thesvg](https://github.com/glincker/thesvg) (MIT) y [Devicon](https://github.com/devicons/devicon) (MIT). El de Canva se ha adaptado añadiendo un fondo blanco.
