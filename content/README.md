# Contenido

`practices.json` es la fuente única de verdad para la lista de prácticas. Cada entrada tiene:

| Campo | Ejemplo | Uso |
|---|---|---|
| `number` | `7` | Orden en el libro |
| `id` | `"007"` | Identificador fijo |
| `slug` | `"007-avalokiteshvara-khasarpani"` | Nombre del archivo de texto y URL en la web |
| `name` | `"Avalokiteshvara Khasarpani"` | Nombre con diacríticos, como en el libro |
| `english` | `"Blue Throat"` o `null` | Traducción que aparece entre paréntesis en el libro |
| `section` | `"trikula-natha"` | Una de las cinco secciones |
| `image` | `"assets/images/originals/7.png"` | Imagen original de la deidad |
| `imageWeb` | `"assets/images/web/7.jpg"` | Versión para pantalla (la genera el script) |
| `imageThumb` | `"assets/images/thumbs/7.jpg"` | Miniatura (la genera el script) |

## Secciones

1. Munindra (1 a 5)
2. Trikula Nātha (6 a 37)
3. Sarvabuddha Mātṛ (38 a 62)
4. Vidyārāja (63 a 107)
5. The Dharmapala (108)

## Texto de las prácticas

`practices-en.json` tiene el texto en inglés de las 108 prácticas, extraído del libro. Cada práctica es una lista de bloques: `prose` (instrucciones), `verse` (oraciones) y `mantra`. Las secciones de `practices.json` tienen además su `intro`. La extracción fue automática: conviene revisarla contra el libro.

## Próximo paso

En `practices/` va un archivo por práctica (`007-avalokiteshvara-khasarpani.md`) con su texto: la visualización, la oración, el mantra de nombre y la oración de bendición. En `common/` va lo que se repite en todas: el armado del plato de ofrendas, el mantra de ofrendas, la dedicación final y el calendario de práctica.

Más adelante, cada texto puede tener versiones en español y portugués (`007-avalokiteshvara-khasarpani.es.md`).
