# Widgets en la pantalla de inicio

Una PWA no puede colocar widgets en la pantalla de inicio de iOS ni de Android: hace falta un contenedor nativo. La app ya está preparada para ello y las reglas de negocio no se repiten.

```
IndexedDB ─► dominio (TypeScript) ─► instantánea JSON ─► puente ─► almacén compartido ─► widget nativo
```

| Pieza | Archivo | Estado |
| --- | --- | --- |
| Cálculos | `src/dominio/cargos.ts` | En uso y con pruebas |
| Contrato JSON | `src/dominio/instantanea.ts` | En uso y con pruebas |
| Puente | `src/estado/puente.ts` | Activo: envía la instantánea con cada cambio si hay contenedor nativo |
| Widget web | `widget.html`, `src/componentes/Widget.tsx` | En uso |
| Widget iOS | `nativo/ios/EspiralWidget.swift` | Punto de partida, sin compilar |
| Widget Android | — | Por desarrollar; indicaciones abajo |

La instantánea trae **14 jornadas ya calculadas**. El widget pasa de una a otra a medianoche, así que sigue siendo exacto aunque no se abra la app. Pasados 14 días sin abrirla, pedirá que se abra.

## iOS (WidgetKit)

1. Envuelve `dist/` en una app con `WKWebView` (o Capacitor) y sirve los archivos desde un origen estable, para que IndexedDB persista.
2. Crea un *target* de tipo Widget Extension y añade `EspiralWidget.swift`.
3. Activa **App Groups** en ambos targets con `group.app.espiral`.
4. Añade al catálogo de la extensión el color `Papel` (claro `#FFFEFB`, oscuro `#211F1C`) y, si quieres los logotipos, los SVG de `src/assets/logos`.
5. Recibe la instantánea en la app:

```swift
final class Receptor: NSObject, WKScriptMessageHandler {
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let texto = m.body as? String else { return }
        UserDefaults(suiteName: "group.app.espiral")?.set(Data(texto.utf8), forKey: "instantanea")
        WidgetCenter.shared.reloadAllTimelines()
    }
}
// configuration.userContentController.add(Receptor(), name: "espiral")
```

6. Registra el esquema `espiral://` para que al pulsar el widget se abra el calendario.

## Android (Jetpack Glance)

1. Envuelve `dist/` en un `WebView` con `WebViewAssetLoader`. Una TWA no sirve: no permite el puente.
2. Expón el receptor con el nombre que espera la web:

```kotlin
class Puente(private val ctx: Context) {
    @JavascriptInterface
    fun publicar(json: String) {
        ctx.getSharedPreferences("espiral", Context.MODE_PRIVATE).edit { putString("instantanea", json) }
        CoroutineScope(Dispatchers.Default).launch { EspiralGlance().updateAll(ctx) }
    }
}
// webView.addJavascriptInterface(Puente(applicationContext), "EspiralAndroid")
```

3. Crea un `GlanceAppWidget` con `SizeMode.Responsive` para 2×2, 4×2 y 4×4, que lea la jornada cuya `fecha` sea la de hoy.
4. Programa con `WorkManager` una actualización poco después de medianoche.

## Cambiar el contrato

Añade campos con libertad. Si cambias o quitas uno, sube `version` y mantén la lectura de la anterior: el sistema puede ejecutar un widget antiguo con una app ya actualizada.
