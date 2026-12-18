# Scripts

## optimize-images.sh

Achica las imágenes (`1.png` … `108.png`) y genera las versiones para pantalla y las miniaturas. Los nombres no cambian.

Necesita ImageMagick (`brew install imagemagick` en Mac). Si no está, en Mac usa `sips`, que ya viene instalado.

```bash
# 1. Antes de subir: achica tus PNG a 2400 px y los copia a assets/images/originals/
./scripts/optimize-images.sh prepare ~/Desktop/imagenes-pujas

# 2. Genera assets/images/web/N.jpg (1200 px) y assets/images/thumbs/N.jpg (400 px)
./scripts/optimize-images.sh derive
```

Si los PNG siguen pesando más de 25 MB cada uno después del paso 1, avisá: conviene pasarlos a JPG.
