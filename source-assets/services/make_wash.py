"""A seamless, faint orange film texture: stains, emulsion veins, scratches and dust, carried in alpha."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

out = Path(sys.argv[1])
SIZE = 1400
rng = np.random.default_rng(24)
y, x = np.mgrid[0 : SIZE, 0 : SIZE]


def noise(sigma_x, sigma_y=None):
    """Gaussian-filtered noise in Fourier space, which is periodic, so the tile has no seams."""
    sigma_y = sigma_x if sigma_y is None else sigma_y
    fx = np.fft.fftfreq(SIZE)[None, :]
    fy = np.fft.fftfreq(SIZE)[:, None]
    gain = np.exp(-2 * np.pi**2 * ((fx * sigma_x) ** 2 + (fy * sigma_y) ** 2))
    n = np.fft.ifft2(np.fft.fft2(rng.standard_normal((SIZE, SIZE))) * gain).real
    return (n - n.mean()) / n.std()


def ramp(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# Orange everywhere, gathering into large stains.
large = noise(170)
medium = noise(46)
stain = ramp(-1.2, 2.2, large + 0.4 * medium)
alpha = 0.012 + 0.04 * stain

# Emulsion veins: the contour lines of a warped noise field, only where the stain is strong.
field = noise(34) + 0.5 * noise(11)
veins = np.exp(-((field / 0.05) ** 2)) * ramp(-0.2, 1.4, large + 0.5 * noise(70))
alpha += 0.032 * veins

# Scratches run the length of the film, thin and broken up along it.
across = noise(0.9, 900)
along = ramp(0.1, 1.2, noise(1.5, 150))
alpha += 0.065 * ramp(1.9, 3.0, across) * along
wide = ramp(1.6, 2.6, noise(5, 1200))
alpha += 0.012 * wide

# Dust and a few hairs, wrapped around the tile edges.
canvas = np.zeros((SIZE, SIZE), np.float32)
for _ in range(620):
    cx, cy = rng.integers(0, SIZE, 2)
    r = rng.choice([1, 1, 1, 2, 2, 3])
    a = rng.uniform(0.1, 0.34)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            d = (dx * dx + dy * dy) ** 0.5
            if d <= r:
                py, px = (cy + dy) % SIZE, (cx + dx) % SIZE
                canvas[py, px] = max(canvas[py, px], a * (1 - 0.5 * d / max(r, 1)))
for _ in range(7):
    px, py = rng.uniform(0, SIZE, 2)
    angle = rng.uniform(0, 2 * np.pi)
    bend = rng.uniform(-0.03, 0.03)
    a = rng.uniform(0.1, 0.2)
    for _ in range(int(rng.uniform(60, 190))):
        canvas[int(py) % SIZE, int(px) % SIZE] = max(canvas[int(py) % SIZE, int(px) % SIZE], a)
        angle += bend + rng.normal(0, 0.012)
        px += np.cos(angle)
        py += np.sin(angle)
alpha = np.maximum(alpha, canvas)
alpha = np.clip(alpha, 0, 1)

# Hotter tangerine where it is strongest, red-orange where it is faint.
heat = ramp(0.02, 0.2, alpha)[..., None]
colour = (1 - heat) * np.array([214, 74, 14]) + heat * np.array([255, 138, 0])

# Royal blue pools where the orange is thinnest, with its own faint veins.
pool = ramp(-0.5, 1.9, 0.75 * noise(190) - 0.65 * large + 0.3 * medium)
blue = 0.01 + 0.09 * pool + 0.03 * np.exp(-((noise(30) / 0.05) ** 2)) * pool
total = 1 - (1 - alpha) * (1 - blue)
share = (alpha / np.maximum(total, 1e-4))[..., None]
colour = share * colour + (1 - share) * np.array([16, 91, 255])
alpha = total
rgba = np.dstack([colour, alpha[..., None] * 255]).round().astype(np.uint8)
image = Image.fromarray(rgba)
for width, name, q in [(1400, "film-wash.webp", 45), (800, "film-wash-small.webp", 40)]:
    tile = image if width == SIZE else image.resize((width, width), Image.LANCZOS)
    tile.save(out / name, "WEBP", quality=q, method=6, alpha_quality=80)
    print(name, tile.size, (out / name).stat().st_size // 1024, "KB", "alpha mean", round(float(alpha.mean()), 3))
