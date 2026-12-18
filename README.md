# Vajrakula Puja

Las 108 prácticas de Oddiyana (*The 108 Practices of Oddiyana*, Lama Dorje Sherab, con prólogo de Lama Fede Andino) como página web, app de iPhone y app de Android.

## Orden de trabajo

1. **Web** (`apps/web/`): primera entrega.
2. **iPhone** (`apps/ios/`).
3. **Android** (`apps/android/`).

Las tres leen el mismo contenido y las mismas imágenes, así que el texto se corrige una sola vez.

## Estructura

```
vajrakula-puja/
├── content/                 Contenido compartido por las tres apps
│   ├── practices.json       Índice de las 108 prácticas (número, nombre, sección, imagen)
│   ├── practices/           Texto de cada práctica, un archivo por práctica (a completar)
│   ├── common/              Textos que se repiten: armado del plato, ofrendas, dedicación
│   └── book/                Notas sobre el libro fuente (el PDF no se sube)
├── assets/
│   └── images/
│       ├── IMAGENES.md      Qué práctica es cada número (1.png a 108.png)
│       ├── originals/       1.png … 108.png (ver abajo)
│       ├── web/             Versión para pantalla, generada por script
│       └── thumbs/          Miniaturas (600 px), generadas por script
├── apps/
│   ├── web/                 Página web
│   ├── ios/                 App de iPhone
│   └── android/             App de Android
├── scripts/                 Herramientas (optimizar imágenes, etc.)
└── docs/                    Decisiones y notas del proyecto
```

## Cómo subir las imágenes

GitHub no acepta archivos de más de 100 MB, y desde la web solo deja subir hasta 25 MB por archivo y 100 archivos por vez. Por eso:

1. Guardá las imágenes en máxima resolución fuera del repo (Drive, disco).
2. Cada imagen se llama con el número de su práctica: `1.png` a `108.png`. [`assets/images/IMAGENES.md`](assets/images/IMAGENES.md) dice qué práctica es cada número.
3. Si pesan demasiado, achicalas antes de subir a 2400 px de lado mayor. El script `scripts/optimize-images.sh` lo hace solo y mantiene los nombres (ver [`scripts/README.md`](scripts/README.md)).
4. Subilas a `assets/images/originals/` en dos tandas (1 a 54 y 55 a 108) desde **Add file → Upload files**.

## Nota

El repositorio es **público**. El libro y las imágenes quedan visibles para cualquiera mientras siga así.
