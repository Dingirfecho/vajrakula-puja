#!/usr/bin/env bash
# Achica las imágenes de las 108 prácticas.
#   prepare <carpeta>  -> assets/images/originals (2400 px, JPEG 85)
#   derive             -> assets/images/web (1200 px) y assets/images/thumbs (400 px)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IMG="$ROOT/assets/images"

resize() { # resize <entrada> <salida.jpg> <px> <calidad>
  if command -v magick >/dev/null 2>&1; then
    magick "$1" -auto-orient -resize "${3}x${3}>" -strip -quality "$4" "$2"
  elif command -v convert >/dev/null 2>&1; then
    convert "$1" -auto-orient -resize "${3}x${3}>" -strip -quality "$4" "$2"
  elif command -v sips >/dev/null 2>&1; then
    sips -s format jpeg -s formatOptions "$4" -Z "$3" "$1" --out "$2" >/dev/null
  else
    echo "Instalá ImageMagick (brew install imagemagick)" >&2; exit 1
  fi
}

process() { # process <carpeta-origen> <carpeta-destino> <px> <calidad>
  mkdir -p "$2"
  local n=0
  shopt -s nullglob nocaseglob
  for f in "$1"/*.{jpg,jpeg,png,webp,tif,tiff,heic}; do
    base="$(basename "${f%.*}")"
    resize "$f" "$2/$base.jpg" "$3" "$4"
    n=$((n + 1))
  done
  echo "$n imágenes -> $2"
}

case "${1:-}" in
  prepare)
    [ -d "${2:-}" ] || { echo "Uso: $0 prepare <carpeta-con-originales>" >&2; exit 1; }
    process "$2" "$IMG/originals" 2400 85 ;;
  derive)
    process "$IMG/originals" "$IMG/web" 1200 82
    process "$IMG/originals" "$IMG/thumbs" 400 80 ;;
  *)
    echo "Uso: $0 prepare <carpeta> | $0 derive" >&2; exit 1 ;;
esac
