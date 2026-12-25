const FECHA=t=>{const D=Date,o=new D(t).getTime()-D.now();globalThis.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+o)}static now(){return D.now()+o}}};
// Comprobación funcional en el navegador real, sobre la compilación de producción.
const { chromium } = require('playwright');
const fs = require('fs');
const U = process.argv[2] ?? 'http://localhost:4173/';
process.chdir(fs.mkdtempSync(require('path').join(require('os').tmpdir(), 'espiral-')));
let mal=0;
const ok=(n,c,x='')=>{if(!c)mal++;console.log((c?'ok   ':'FALLO'),n,c?'':x)};
const T='2026-12-25T10:00:00';const M={viewport:{width:390,height:844},hasTouch:true,isMobile:true};
(async()=>{const b=await chromium.launch();
const nuevo=async(o={},t=T)=>{const c=await b.newContext({locale:'es-ES',serviceWorkers:'block',...M,...o});const p=await c.newPage();p.on('pageerror',e=>ok('sin errores JS',false,e.message));await (t===T?p.addInitScript(FECHA,t):p.clock.install({time:new Date(t)}));await p.goto(U);await p.waitForTimeout(500);return p};
const tx=async p=>(await p.locator('body').innerText()).replace(/\u00a0/g,' ');
const hero=async p=>(await p.locator('h1 + p .sr-only').first().textContent()).replace(/\u00a0/g,' ');
const w=(p,n=700)=>p.waitForTimeout(n);
await Promise.all([
(async()=>{ // alta, edición, pausa, borrado, persistencia
 const p=await nuevo();await p.getByText('Empezar desde cero').click();await w(p);
 ok('estado vacío',(await tx(p)).includes('Añade tu primera suscripción'));
 await p.getByLabel('Añadir suscripción',{exact:true}).last().click();await w(p);
 await p.getByRole('button',{name:'Netflix'}).click();await w(p);
 ok('foco en importe',await p.evaluate(()=>document.activeElement.inputMode==='decimal'));
 await p.getByRole('button',{name:'Añadir suscripción'}).last().click();ok('valida importe',(await tx(p)).includes('Escribe el importe'));
 await p.getByLabel('Importe en euros').fill('13,99');await p.getByRole('button',{name:'Día 31'}).click();
 ok('avisa de meses cortos',(await tx(p)).includes('contará el último'));
 await p.getByRole('button',{name:'Añadir suscripción'}).last().click();await w(p);
 ok('importe pendiente',await hero(p)==='13,99 €',await hero(p));
 await p.getByLabel('Mes siguiente').click();await p.getByLabel('Mes siguiente').click();await w(p,900);
 ok('día 31 en febrero → 28',(await p.locator('[data-dia="28"]').last().getAttribute('aria-label')).includes('Netflix'));
 ok('título febrero',(await tx(p)).includes('A pagar en febrero'));
 await p.getByLabel('Volver al mes actual').click();await w(p,900);
 // reconocimiento al escribir + anual
 await p.getByLabel('Añadir suscripción',{exact:true}).last().click();await w(p);await p.getByText('Otra suscripción').click();await w(p);
 await p.getByLabel('Nombre del servicio').fill('Disney plus');await p.getByLabel('Importe en euros').fill('109,90');await p.getByText('Cada año').click();
 ok('reconoce el logo',await p.locator('[role=dialog] img').first().evaluate(e=>e.naturalWidth>0||e.src.length>0));
 await p.getByRole('button',{name:'enero',exact:true}).click();await p.getByRole('button',{name:'Día 1',exact:true}).click();
 ok('cruza de año',(await tx(p)).includes('1 de enero de 2027'));
 await p.keyboard.press('Enter');await p.getByLabel('Importe en euros').press('Enter');await w(p);
 ok('anual no cuenta en diciembre',await hero(p)==='13,99 €',await hero(p));
 await p.getByLabel('Mes siguiente').click();await w(p,900);ok('enero = mensual + anual',await hero(p)==='123,89 €',await hero(p));
 await p.reload();await w(p);ok('persiste al recargar',await hero(p)==='13,99 €'&&(await tx(p)).includes('123,89 €'));
 // pausa y borrado con deshacer
 await p.getByLabel('Gestionar suscripciones').click();await w(p);await p.getByLabel('Pausar Netflix').click();await w(p);
 ok('en pausa',(await tx(p)).includes('En pausa'));await p.getByText('Deshacer').click();await w(p);
 await p.getByLabel('Editar Netflix').click();await w(p);await p.getByLabel('Importe en euros').fill('15');await p.getByText('Guardar cambios').click();await w(p);await p.getByLabel('Cerrar').click();await w(p);
 ok('edición aplicada',await hero(p)==='15,00 €',await hero(p));
 await p.locator('li').getByText('Netflix').click();await w(p);await p.getByRole('button',{name:'Eliminar'}).click();await w(p);
 ok('«Todo al día» + siguiente',/Todo al día este mes[\s\S]*Siguiente: Disney plus, en 7 días/.test(await tx(p)),await tx(p));
 await p.getByText('Deshacer').click();await w(p);ok('deshacer borrado',await hero(p)==='15,00 €');
 // exportar / vaciar / importar
 await p.getByLabel('Ajustes').click();await w(p);const [d]=await Promise.all([p.waitForEvent('download'),p.getByText('Exportar',{exact:true}).click()]);const f='copia.json';await d.saveAs(f);
 ok('exporta',JSON.parse(fs.readFileSync(f)).suscripciones.length===2&&d.suggestedFilename()==='suscripciones-2026-12-25.json');
 fs.writeFileSync('mala.json','{"a":1}');await p.locator('input[type=file]').setInputFiles('mala.json');await w(p,300);ok('rechaza copia ajena',(await tx(p)).includes('no es una copia de seguridad'));
 await p.getByRole('button',{name:/^Empezar desde cero/}).click();await w(p,300);await p.getByText('Borrar todo').click();await w(p);ok('vaciado',await hero(p)==='0,00 €');
 await p.getByLabel('Ajustes').click();await w(p);await p.locator('input[type=file]').setInputFiles(f);await w(p);ok('importa',await hero(p)==='15,00 €',await hero(p));
 // widget en vivo
 const q=await p.context().newPage();await q.addInitScript(FECHA,T);await q.goto(U+'widget.html?tamano=grande');await w(q);ok('widget con datos reales',(await tx(q)).replace(/\s/g,'').includes('15,00€'),await tx(q));
 await p.bringToFront();await p.locator('li').getByText('Netflix').click();await w(p);await p.getByRole('button',{name:'Pausar'}).click();await w(p);
 ok('widget se actualiza solo',(await tx(q)).replace(/\s/g,'').includes('0,00€')&&!(await tx(q)).includes('15,00'),await tx(q));
 await q.getByLabel('Abrir Suscripciones').click();await w(q);ok('widget abre la app',(await tx(q)).includes('Queda este mes')&&!q.url().includes('widget'));
})(),
(async()=>{ // gestos, atrás, tema, teclado
 const p=await nuevo();await p.getByText('Probar con datos').click();await w(p,900);
 const c=await p.context().newCDPSession(p);const cal=await p.locator('.calendario').boundingBox();const y=cal.y+200;
 const desliza=async(x0,x1,dy=0)=>{const P=(x,y)=>[{x,y}];await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:P(x0,y)});for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:P(x0+(x1-x0)*i/8,y+dy*i/8)});await p.waitForTimeout(16)}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await w(p,900)};
 await desliza(320,90);ok('deslizar a la izquierda → enero',(await tx(p)).includes('A pagar en enero'));ok('deslizar no abre panel',await p.locator('[role=dialog]').count()===0);ok('queda una sola hoja',await p.locator('.hoja').count()===1);
 await desliza(80,310);await desliza(80,310);ok('deslizar a la derecha → noviembre',(await tx(p)).includes('Cargos de noviembre'));
 await desliza(200,180);ok('gesto corto no cambia',(await tx(p)).includes('Cargos de noviembre'));
 for(let i=0;i<14;i++)await p.getByLabel('Mes siguiente').click();await w(p,900);ok('14 toques rápidos → enero 2028',(await tx(p)).includes('enero de 2028'),(await tx(p)).slice(0,60));ok('una hoja tras toques rápidos',await p.locator('.hoja').count()===1);
 await p.getByRole('button',{name:/Elegir mes y año/}).click();await w(p);await p.getByLabel('Año siguiente').click();await p.getByRole('button',{name:/^Febrero/}).click();await w(p,900);ok('selector → febrero 2029',(await tx(p)).includes('febrero de 2029'));
 await p.getByLabel('Volver al mes actual').click();await w(p,900);
 await p.locator('[data-dia="28"]').click();await w(p);ok('panel del día suma',(await tx(p)).includes('37,98 €'));await p.goBack();await w(p);ok('«Atrás» cierra el panel',await p.locator('[role=dialog]').count()===0&&p.url()===U);
 await p.locator('[data-dia="28"]').click();await w(p);{const h=await p.locator('[role=dialog]').boundingBox();const x=195,y0=h.y+30;await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x-60,y:y0}]});for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-60,y:y0+i*28}]});await p.waitForTimeout(16)}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await w(p)}ok('arrastrar cierra el panel',await p.locator('[role=dialog]').count()===0);
 await p.getByLabel('Cambiar a modo oscuro').click();await w(p);await p.reload();await w(p);ok('tema persiste',await p.evaluate(()=>document.documentElement.dataset.modo)==='oscuro');
 await p.locator('[data-dia="25"]').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await w(p);ok('teclado abre Netflix',(await p.locator('[role=dialog]').innerText()).includes('Netflix'));await p.keyboard.press('Escape');await w(p);ok('Escape devuelve el foco',await p.evaluate(()=>document.activeElement.dataset.dia)==='26');
})(),
(async()=>{ // cambio de medianoche, movimiento reducido
 const p=await nuevo({reducedMotion:'reduce'},'2026-12-31T23:59:20');await p.getByText('Probar con datos').click();await w(p);await p.clock.fastForward(90_000);await w(p,400);
 ok('medianoche: el día se actualiza',(await tx(p)).includes('Cargos de diciembre'),(await tx(p)).slice(0,80));
 await p.getByLabel('Mes siguiente').click();await w(p,150);ok('movimiento reducido: cambio directo',await p.locator('.hoja').count()===1&&(await tx(p)).includes('Queda este mes'));
})(),
(async()=>{ // sin conexión
 const c=await b.newContext({locale:'es-ES',...M});const p=await c.newPage();await p.goto(U);await p.getByText('Probar con datos').click();await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));await w(p,1500);await c.setOffline(true);await p.reload();await w(p);ok('funciona sin conexión',(await tx(p)).includes('Queda este mes'));await p.goto(U+'widget.html');await w(p);ok('widget sin conexión',(await tx(p)).includes('Queda este mes'));
})(),
(async()=>{ // anchos: nada desborda
 for(const width of [320,360,768,1024,1440]){const p=await nuevo({viewport:{width,height:800},isMobile:width<800});await p.getByText('Probar con datos').click();await w(p,500);
  for(const v of ['Calendario','Estadísticas','Widgets']){await p.getByRole('navigation').getByText(v).click();await w(p,500);const r=await p.evaluate(()=>[Math.max(document.documentElement.scrollWidth,...[...document.querySelectorAll('button:not(.carril *),nav')].map(e=>Math.ceil(e.getBoundingClientRect().right))),innerWidth]);ok(`${width}px ${v}`,r[0]<=width,r.join())}
  if(width===320){await p.screenshot({path:'n3.png'});await p.getByRole('navigation').getByText('Calendario').click();await w(p);await p.screenshot({path:'n1.png'});await p.getByRole('navigation').getByText('Estadísticas').click();await w(p,900);await p.screenshot({path:'n2.png'});await p.getByLabel('Añadir suscripción',{exact:true}).last().click();await w(p);await p.getByRole('button',{name:'Canva'}).click();await w(p);await p.screenshot({path:'n4.png'})}
  await p.context().close()}
})(),
]);console.log(mal?`${mal} FALLOS`:'TODO CORRECTO');await b.close();process.exitCode=mal?1:0})().catch(e=>{console.log('ABORTADO',e.message);process.exit(1)})
