# Web

Primera versión: índice de las 108 prácticas por las cinco secciones del libro, con la imagen de cada una, y una vista de lectura por práctica. Colores y tipografía del Vajrakula Design System.

## Cómo verla

Abrí `apps/web/index.html` en el navegador. Funciona sin servidor.

- Las pestañas de arriba saltan a cada sección.
- El buscador filtra por nombre (sin importar los diacríticos: "tara" encuentra "Tārā") o por número. Enter abre la primera.
- Cada práctica tiene su dirección, por ejemplo `index.html#/41`. Con las flechas ← → se pasa a la anterior o la siguiente, y Esc vuelve al índice.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página |
| `styles.css` | Estilos, con los tokens del Design System |
| `app.js` | Índice, búsqueda y lector |
| `data/` | Datos generados desde `content/` (`base.js` y un archivo por idioma). No editar a mano |

Si cambia algo en `content/`, regenerá los datos con `python3 scripts/build-web-data.py`.
Las imágenes salen de `assets/images/thumbs/` (índice) y `assets/images/web/` (lector).

## Idiomas

Inglés (original del libro), español, portugués, francés, alemán, griego, hindi y chino mandarín (simplificado). El selector está arriba a la derecha; la página recuerda el idioma elegido y, la primera vez, usa el del navegador. También se puede forzar con `index.html?lang=es`.

Los textos de cada idioma están en `content/i18n/<idioma>.json`. Las frases que se repiten en las 108 prácticas se traducen una sola vez (`common`). Los nombres de las deidades y los mantras no se traducen. Para ver si a un idioma le falta algo: `python3 scripts/i18n.py check`.
