# Scripts

## optimize-images.sh

Achica las imágenes antes de subirlas y genera las versiones para pantalla y las miniaturas.

Necesita ImageMagick (`brew install imagemagick` en Mac). Si no está, en Mac usa `sips`, que ya viene instalado.

```bash
# 1. Antes de subir: achica tus originales a 2400 px y los copia a assets/images/originals/
./scripts/optimize-images.sh prepare ~/Desktop/imagenes-pujas

# 2. Genera assets/images/web (1200 px) y assets/images/thumbs (400 px)
./scripts/optimize-images.sh derive
```

Las imágenes tienen que estar ya renombradas según `assets/images/IMAGENES.md`.
