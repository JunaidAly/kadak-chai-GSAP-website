#!/usr/bin/env bash
# Generate numbered placeholder WebP frames with ffmpeg's testsrc, so scroll
# animations can be built before the real assets exist.
#
#   bash scripts/placeholder-frames.sh           # only fills EMPTY folders
#   bash scripts/placeholder-frames.sh --force   # replaces existing frames too
#
# Output:
#   public/frames/sceneX/0001.webp ... 0120.webp    (1600px wide, desktop)
#   public/frames/sceneX-m/0001.webp ... 0120.webp  (800px wide, mobile)
set -euo pipefail

COUNT=120
FPS=30
SCENES=(sceneA sceneB sceneC)
FORCE=0
[[ "${1:-}" == "--force" ]] && FORCE=1

cd "$(dirname "$0")/.."

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg not found on PATH. Install it (winget install Gyan.FFmpeg) and restart the terminal." >&2
  exit 1
fi

DURATION=$(awk "BEGIN { print $COUNT / $FPS }")

# drawtext needs a font. On Windows, point straight at Arial so fontconfig isn't needed.
FONT=""
if [[ -f /c/Windows/Fonts/arial.ttf ]]; then
  FONT="fontfile='C\:/Windows/Fonts/arial.ttf':"
fi

make_frames() {
  local dir=$1 width=$2 height=$3 label=$4
  if compgen -G "$dir/*.webp" >/dev/null; then
    if [[ $FORCE -eq 0 ]]; then
      echo "skip  $dir (already has $(ls "$dir"/*.webp | wc -l) frames; use --force to replace)"
      return
    fi
    rm -f "$dir"/*.webp
  fi
  mkdir -p "$dir"
  # testsrc gives a moving pattern + counter; drawtext stamps scene name and frame number.
  ffmpeg -hide_banner -loglevel error -y \
    -f lavfi -i "testsrc=size=${width}x${height}:rate=${FPS}:duration=${DURATION}" \
    -vf "drawtext=${FONT}text='${label}  %{eif\:n+1\:d\:4}':x=(w-tw)/2:y=h-th-40:fontsize=$((width / 20)):fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=20" \
    -frames:v "$COUNT" -c:v libwebp -quality 70 \
    "$dir/%04d.webp"
  echo "made  $dir ($(ls "$dir"/*.webp | wc -l) frames)"
}

for s in "${SCENES[@]}"; do
  make_frames "public/frames/$s"   1600 900 "$s"
  make_frames "public/frames/$s-m" 800  450 "$s-m"
done
