# STEREON en Google Play (TWA)

Estado: la PWA ya tiene manifest, service worker, icono normal y maskable, y política de privacidad (privacidad.html, completar [FECHA] y [CORREO]).

## Importante: dónde se aloja
El archivo `.well-known/assetlinks.json` tiene que estar en la RAÍZ del dominio. Una página de proyecto como
`usuario.github.io/stereon-v2/` NO sirve para eso. Hay dos caminos:
1. Repo llamado exactamente `TU-USUARIO.github.io` con estos archivos en la raíz (la app quedaría en `https://TU-USUARIO.github.io/`).
2. Un dominio propio apuntando a GitHub Pages.
`.nojekyll` ya está incluido para que GitHub publique la carpeta `.well-known`.

## Pasos
1. Cuenta de Play Console (ver requisitos en el reporte).
2. PWABuilder.com: pegar la URL de la app > Package for stores > Android. Package ID sugerido: app.stereon.radio. Descargar el .aab.
   (Alternativa: Bubblewrap con twa-manifest.EJEMPLO.json.)
3. En Play Console subir el .aab. Play App Signing da un SHA-256: ponerlo en assetlinks.EJEMPLO.json, renombrarlo `assetlinks.json` y subirlo a `.well-known/assetlinks.json` en la raíz del sitio. Sin eso la app muestra barra del navegador.
4. Ficha: nombre, descripción, icono 512x512, imagen destacada 1024x500, mínimo 2 capturas de teléfono, URL de privacidad, cuestionario de contenido y de seguridad de datos.
5. Prueba cerrada y producción según las reglas vigentes de Google.
