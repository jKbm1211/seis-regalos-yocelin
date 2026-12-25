# Seis regalos, un solo sentimiento

Una experiencia navideña interactiva hecha con HTML, CSS y JavaScript. No necesita servidor, base de datos ni claves API. `assets/fondo-principal.png` es el fondo de la página principal y del escenario del árbol.

## Ejecutarla

Abre `index.html` en el navegador. También puedes abrir la carpeta en Visual Studio Code y usar la extensión Live Server si ya la tienes instalada. Las fuentes web usan Google Fonts; si no hay conexión, se muestran fuentes de respaldo.

## Personalizar

Edita `config.js` para cambiar la carta, el poema, las razones, el mensaje de bienvenida y el deseo final. Las razones de ejemplo están marcadas para que las reemplaces por motivos reales; no describen rasgos inventados de Yocelin.

El regalo 4 usa `Sia - Snowman(MP3_160K).mp3`; el botón global de música usa `focas.mp3`. Ambos archivos van en la raíz del proyecto. Puedes cambiar sus rutas con `song` y `toggleSong` en `config.js`. Si falta uno, su control se desactiva o muestra una indicación, sin errores de reproducción.

El progreso se guarda en `localStorage` del navegador. Para empezar de nuevo, borra los datos del sitio en el navegador (o ejecuta `localStorage.removeItem('yocelin-gifts-opened')` en la consola de la página).

## Publicar gratis en GitHub Pages

1. Crea un repositorio en GitHub y sube `index.html`, `styles.css`, `app.js`, `config.js` y este README (además de `assets/cancion.mp3`, si añades música).
2. En el repositorio, abre **Settings → Pages**.
3. En **Build and deployment**, selecciona **Deploy from a branch**, elige `main` y `/ (root)`, y guarda.
4. Espera a que GitHub Pages publique el sitio y abre la dirección que aparece en esa pantalla.

El archivo MP3 debe ser tuyo o tener una licencia que permita publicarlo.
