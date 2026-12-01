"""Turns a landscape photo into the field's two small grid images.

  <name>-colors.png  each cell's color
  <name>-kinds.png   each cell's kind (which shape it grows into), stored as
                     the gray value, matching KIND in js/palette.js

Plain resizing averages small details into mud. Instead each cell takes the
mean color of its dominant kind, and vivid minority kinds (flowers, clothing)
may claim a cell first; see landscape_profiles.py.

Usage: python3 make_grid.py <photo> <out-dir> <name> <profile> [cols] [rows]
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from landscape_profiles import PROFILES


def hls(img):
    """Vectorized RGB -> (hue degrees, lightness, saturation) for an HxWx3 array."""
    rgb = img.astype(float) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    l = (mx + mn) / 2
    d = mx - mn
    s = np.where(d == 0, 0, d / np.maximum(1e-9, 1 - np.abs(2 * l - 1)))
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    safe = np.maximum(d, 1e-9)
    h = np.select(
        [mx == r, mx == g],
        [((g - b) / safe) % 6, (b - r) / safe + 2],
        (r - g) / safe + 4,
    ) * 60
    return h, l, s


def classify(img, profile):
    h, l, s = hls(img)
    row = np.broadcast_to(np.linspace(0, 1, img.shape[0])[:, None], h.shape)
    return profile["classify"](h, l, s, row)


def cell_kind(kinds, priority):
    for kind, share in priority.items():
        if (kinds == kind).mean() >= share:
            return kind
    return np.bincount(kinds).argmax()


def build_grid(img, kinds, priority, cols, rows):
    ys = np.linspace(0, img.shape[0], rows + 1).astype(int)
    xs = np.linspace(0, img.shape[1], cols + 1).astype(int)
    colors = np.zeros((rows, cols, 3), dtype=np.uint8)
    cell_kinds = np.zeros((rows, cols), dtype=np.uint8)
    for y in range(rows):
        for x in range(cols):
            block = (slice(ys[y], ys[y + 1]), slice(xs[x], xs[x + 1]))
            pixels = img[block].reshape(-1, 3).astype(float)
            block_kinds = kinds[block].ravel()
            kind = cell_kind(block_kinds, priority)
            colors[y, x] = pixels[block_kinds == kind].mean(axis=0).round().clip(0, 255)
            cell_kinds[y, x] = kind
    return colors, cell_kinds


def main(src, out_dir, name, profile_name, cols=220, rows=None):
    if profile_name not in PROFILES:
        sys.exit(f"Unknown profile '{profile_name}'. Choose from: {', '.join(PROFILES)}")
    profile = PROFILES[profile_name]
    img = np.asarray(Image.open(src).convert("RGB"))
    rows = rows or round(cols * img.shape[0] / img.shape[1])
    colors, kinds = build_grid(img, classify(img, profile), profile["priority"], cols, rows)
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    Image.fromarray(colors).save(out / f"{name}-colors.png")
    Image.fromarray(kinds, mode="L").save(out / f"{name}-kinds.png")
    print(f"{name}: {cols}x{rows}, kinds {np.bincount(kinds.ravel(), minlength=9).tolist()}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if len(args) < 4:
        sys.exit(__doc__)
    main(*args[:4], *(int(a) for a in args[4:6]))
