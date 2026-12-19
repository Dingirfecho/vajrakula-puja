# Apps de iPhone y Android

Las apps envuelven la web (`apps/web`) con [Capacitor](https://capacitorjs.com). El contenido, los textos en 8 idiomas y las 108 imágenes (versiones `web` y `thumbs`) van **dentro** de la app, así que funciona sin conexión.

- Proyecto iOS: `apps/ios` (abrir con Xcode)
- Proyecto Android: `apps/android` (abrir con Android Studio)
- Id de la app: `com.vajrakula.puja` · Nombre en las tiendas: `Vajrakula - Pujas from Oddiyana` · Nombre bajo el ícono: `108 Pujas` (iOS: `CFBundleDisplayName` en `apps/ios/App/App/Info.plist`; Android: `app_name` en `apps/android/app/src/main/res/values/strings.xml`)
- Íconos y splash: fuentes en `assets/`, se regeneran con `npx @capacitor/assets generate` (con enlaces temporales `ios` y `android` a `../ios` y `../android`).

## Requisitos en la Mac

- Node.js 24 o superior (`node -v`)
- Xcode actualizado (iPhone) y Android Studio (Android)

## Cada vez que cambia la web

```bash
cd apps/app
npm install        # solo la primera vez
npm run sync       # copia apps/web + imágenes a las apps
```

## iPhone → App Store

```bash
npm run ios        # abre Xcode
```

1. En Xcode: target **App** → *Signing & Capabilities* → elegir tu Team.
2. *General*: versión (1.0.0) y build (1, sube en cada envío).
3. Destino **Any iOS Device** → *Product → Archive* → *Distribute App* → *App Store Connect*.
4. En App Store Connect: crear la app con el bundle id `com.vajrakula.puja`, capturas, descripción, y enviar a revisión (o a TestFlight primero).

## Android → Google Play

```bash
npm run android    # abre Android Studio
```

1. *Build → Generate Signed App Bundle* → **Android App Bundle** → crear (y guardar bien) la clave de firma. Nunca subir la clave al repo.
2. Versión en `apps/android/app/build.gradle` (`versionCode` sube en cada envío, `versionName` "1.0.0").
3. En Play Console: crear la app, subir el `.aab` a *Prueba interna*, completar ficha, clasificación de contenido y seguridad de datos (la app no recoge datos).

## Publicación automática (GitHub Actions)

El workflow **Publicar apps** (`.github/workflows/publicar-apps.yml`) compila, firma y sube las dos apps. Se lanza a mano desde la pestaña *Actions* → *Publicar apps* → *Run workflow*.

Secrets que necesita (Settings → Secrets and variables → Actions):

| Secret | Qué es | Cómo cargarlo |
|---|---|---|
| `APPLE_APP_STORE` | archivo `.p8` de una clave de equipo de la App Store Connect API, rol **Admin** | `bash scripts/cargar-claves-apple.sh AuthKey_XXXX.p8` |
| `APPLE_KEY_ID`, `APPLE_ISSUER_ID`, `APPLE_TEAM_ID` | datos de esa clave y de tu cuenta | el mismo script los pregunta |
| `GOOGLE_PLAY_STORE` | JSON de la cuenta de servicio con permiso de publicar en Play Console | a mano en GitHub |
| `ANDROID_KEYSTORE`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` | clave de subida de Android | `bash scripts/crear-clave-android.sh` (una sola vez) |

Antes de la primera vez:

- **Apple:** crear la app en App Store Connect con el bundle id `com.vajrakula.puja` (Xcode registra el id solo en el primer build si no existe). La versión llega a **TestFlight**; el envío a revisión se hace desde App Store Connect.
- **Google:** crear la app en Play Console. Google exige subir **a mano** el primer `.aab`: correr el workflow con *Subir a Google Play* desmarcado, bajar el artefacto `android-aab` del run y subirlo en *Prueba interna*. Desde ahí, el workflow sube solo. Mientras la app no esté aprobada, usar estado `draft`.
