"""
Builds transparent logo + favicon files from references/kadak-logo-original.jpg.

Only the cream background connected to the image edges is removed (flood fill),
so the cream stripes inside the kulhad stay cream instead of turning see-through.

    py scripts/make-icons.py

Outputs:
  public/kadak-mark.png          transparent, trimmed, 320px tall (navbar / preloader)
  src/app/icon.png         transparent, square 512 (favicon)
  src/app/apple-icon.png   180x180 on cream (iOS doesn't support transparent icons)
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "references" / "kadak-logo-original.jpg"
BG = np.array([242, 233, 216], dtype=np.int16)  # sampled background colour
STRIPE = 61  # px (source res): tallest horizontal gap to seal
TOL = 26  # colour distance that still counts as background (JPEG noise + soft edges)

img = Image.open(SRC).convert("RGB")
rgb = np.asarray(img).astype(np.int16)
near_bg = np.abs(rgb - BG).max(axis=2) <= TOL

# keep only the near-background pixels connected to the border (the outside)
labels, _ = ndimage.label(near_bg)
edge_labels = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
outside = np.isin(labels, edge_labels[edge_labels > 0])

# the cream stripes on the cup run out to its edge, so the fill above leaks into
# them; a vertical-only close (thin horizontal gaps) seals them back in
solid = ndimage.binary_closing(~outside, structure=np.ones((STRIPE, 1), bool))
fg = ~outside
widths = fg.sum(axis=1)
rim = int(np.argmax(widths > 0.4 * widths.max()))  # first wide row = cup rim, steam stays untouched
solid[:rim] = False
outside &= ~solid

# soft alpha: fully transparent outside, anti-aliased 1-2px edge
alpha = Image.fromarray(np.where(outside, 0, 255).astype(np.uint8))
alpha = alpha.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
rgba = img.copy()
rgba.putalpha(alpha)

# trim to content, then pad a little
bbox = rgba.getbbox()
logo = rgba.crop(bbox)

def padded(im, pad_ratio, square):
    w, h = im.size
    pad = int(max(w, h) * pad_ratio)
    W, H = (max(w, h) + 2 * pad,) * 2 if square else (w + 2 * pad, h + 2 * pad)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.paste(im, ((W - w) // 2, (H - h) // 2), im)
    return canvas

nav = padded(logo, 0.03, square=False)
nav = nav.resize((round(nav.width * 320 / nav.height), 320), Image.LANCZOS)
nav.save(ROOT / "public" / "kadak-mark.png", optimize=True)

fav = padded(logo, 0.02, square=True).resize((512, 512), Image.LANCZOS)
fav.save(ROOT / "src" / "app" / "icon.png", optimize=True)

apple = Image.new("RGBA", (180, 180), (242, 232, 218, 255))
a = padded(logo, 0.10, square=True).resize((180, 180), Image.LANCZOS)
apple.paste(a, (0, 0), a)
apple.convert("RGB").save(ROOT / "src" / "app" / "apple-icon.png", optimize=True)

print("logo", nav.size, "| favicon", fav.size, "| apple", apple.size, "| content bbox", bbox)
