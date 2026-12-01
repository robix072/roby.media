"""Bake the film burn onto the page colour with a screen blend, fading every edge that lands inside the page."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

source = Path(sys.argv[1])  # burn-original.png
public = Path(sys.argv[2])  # public/services
burn = np.asarray(Image.open(source).convert("RGB")).astype(np.float32) / 255
burn = np.clip((burn - 0.012) / 0.988, 0, 1)


def ramp(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


ly, lx = np.mgrid[0 : burn.shape[0], 0 : burn.shape[1]]
x, y = lx / burn.shape[1], ly / burn.shape[0]
# Only the right edge meets the page edge. Left, top and bottom all land inside the page.
feather = ramp(0.0, 0.3, x) * ramp(0.0, 0.07, y) * (1 - ramp(0.8, 1.0, y))
# Dimmer where text sits over it, full strength against the right edge.
gain = 0.46 + 0.44 * ramp(0.45, 0.95, x)
burn = burn * (feather * gain)[..., None]
paper = np.array([25, 26, 35], dtype=np.float32) / 255
baked = 1 - (1 - paper) * (1 - burn)
image = Image.fromarray((baked * 255).round().astype(np.uint8))
for width, name, q in [(1024, "leak.webp", 84), (620, "leak-small.webp", 80)]:
    out = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
    out.save(public / name, "WEBP", quality=q, method=6)
    print(name, out.size, (public / name).stat().st_size // 1024, "KB")
