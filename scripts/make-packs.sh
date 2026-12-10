#!/usr/bin/env bash
# Builds the 4 blend pack images from the one real Elaichi pouch photo:
# same kraft pouch, a coloured label per blend (like a real product range).
# The cardamom pods stay: every Kadak blend uses elaichi.
#
#   bash scripts/make-packs.sh
#
# Output: public/images/blend-{elaichi,masala,karak,kashmiri}.png (720x900)
# Replace any of them with a real photo later; same names, same 4:5 ratio.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC="references/Gemini_Generated_Image_p9et5rp9et5rp9et.jpeg"   # 1817x2272, label at ~672,988 468x296
OUT="public/images"
mkdir -p "$OUT"

FONT_SERIF="C\:/Windows/Fonts/georgiab.ttf"
FONT_SANS="C\:/Windows/Fonts/arial.ttf"

make() { # file name labelColour textColour
  local file=$1 name=$2 color=$3 ink=$4
  local size=96; (( ${#name} > 7 )) && size=80   # long names get a smaller size
  ffmpeg -v error -y -i "$SRC" -vf "\
drawbox=x=660:y=972:w=492:h=328:color=${color}:t=fill,\
drawbox=x=684:y=996:w=444:h=280:color=${ink}@0.55:t=3,\
drawtext=fontfile='${FONT_SANS}':text='KADAK CHAI':fontsize=30:fontcolor=${ink}:x=(906-tw/2):y=1032,\
drawtext=fontfile='${FONT_SERIF}':text='${name}':fontsize=${size}:fontcolor=${ink}:x=(906-tw/2):y=(1150-th/2),\
drawtext=fontfile='${FONT_SANS}':text='250 g  ·  loose leaf':fontsize=28:fontcolor=${ink}@0.85:x=(906-tw/2):y=1222,\
scale=720:-1" -frames:v 1 -compression_level 9 "$OUT/$file"
  echo "made $OUT/$file"
}

make blend-elaichi.png  "Elaichi"  "0x5E7046" "0xF2E8DA"   # cardamom green
make blend-masala.png   "Masala"   "0xB5541C" "0xF2E8DA"   # terracotta
make blend-karak.png    "Karak"    "0x2B1D14" "0xF2E8DA"   # strong brew
make blend-kashmiri.png "Kashmiri" "0xD49A9A" "0x2B1D14"   # noon chai pink
