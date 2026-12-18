# Contenido

`practices.json` es la fuente única de verdad para la lista de prácticas. Cada entrada tiene:

| Campo | Ejemplo | Uso |
|---|---|---|
| `number` | `7` | Orden en el libro |
| `id` | `"007"` | Identificador fijo |
| `slug` | `"007-avalokiteshvara-khasarpani"` | Nombre de archivo de texto e imagen, y URL en la web |
| `name` | `"Avalokiteshvara Khasarpani"` | Nombre con diacríticos, como en el libro |
| `english` | `"Blue Throat"` o `null` | Traducción que aparece entre paréntesis en el libro |
| `section` | `"trikula-natha"` | Una de las cinco secciones |
| `image` | `"assets/images/originals/007-....jpg"` | Imagen de la deidad |

## Secciones

1. Munindra (1 a 5)
2. Trikula Nātha (6 a 37)
3. Sarvabuddha Mātṛ (38 a 62)
4. Vidyārāja (63 a 107)
5. The Dharmapala (108)

## Próximo paso

En `practices/` va un archivo por práctica (`007-avalokiteshvara-khasarpani.md`) con su texto: la visualización, la oración, el mantra de nombre y la oración de bendición. En `common/` va lo que se repite en todas: el armado del plato de ofrendas, el mantra de ofrendas, la dedicación final y el calendario de práctica.

Más adelante, cada texto puede tener versiones en español y portugués (`007-avalokiteshvara-khasarpani.es.md`).
