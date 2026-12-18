#!/usr/bin/env bash
# Achica las imágenes de las 108 prácticas (1.png … 108.png).
#   prepare <carpeta>  -> assets/images/originals (PNG, 2400 px de lado mayor, mismo nombre)
#   derive             -> assets/images/web (JPG, 1200 px) y assets/images/thumbs (JPG, 600 px)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IMG="$ROOT/assets/images"

resize() { # resize <entrada> <salida> <px> <calidad>  (formato según la extensión de salida)
  local fmt="${2##*.}"; [ "$fmt" = jpg ] && fmt=jpeg
  if command -v magick >/dev/null 2>&1; then
    magick "$1" -auto-orient -resize "${3}x${3}>" -strip -depth 8 -quality "$4" "$2"
  elif command -v convert >/dev/null 2>&1; then
    convert "$1" -auto-orient -resize "${3}x${3}>" -strip -depth 8 -quality "$4" "$2"
  elif command -v sips >/dev/null 2>&1; then
    sips -s format "$fmt" -s formatOptions "$4" -Z "$3" "$1" --out "$2" >/dev/null
  else
    echo "Instalá ImageMagick (brew install imagemagick)" >&2; exit 1
  fi
}

process() { # process <origen> <destino> <px> <calidad> <extensión>
  mkdir -p "$2"
  local n=0
  shopt -s nullglob nocaseglob
  for f in "$1"/*.{png,jpg,jpeg,webp,tif,tiff,heic}; do
    base="$(basename "${f%.*}")"
    resize "$f" "$2/$base.$5" "$3" "$4"
    n=$((n + 1))
  done
  echo "$n imágenes -> $2"
}

case "${1:-}" in
  prepare)
    [ -d "${2:-}" ] || { echo "Uso: $0 prepare <carpeta-con-originales>" >&2; exit 1; }
    process "$2" "$IMG/originals" 2400 95 png ;;
  derive)
    process "$IMG/originals" "$IMG/web" 1200 82 jpg
    process "$IMG/originals" "$IMG/thumbs" 600 78 jpg ;;
  *)
    echo "Uso: $0 prepare <carpeta> | $0 derive" >&2; exit 1 ;;
esac
