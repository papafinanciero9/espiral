import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { avisar } from './estado/ui';
import './estado/instalacion';
import './estilos/app.css';

createRoot(document.getElementById('raiz')!).render(<App />);

const actualizar = registerSW({
  onNeedRefresh: () => avisar('Hay una versión nueva', { texto: 'Actualizar', hacer: () => void actualizar(true) }, true),
});
