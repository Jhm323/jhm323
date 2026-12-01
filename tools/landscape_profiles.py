"""Per-landscape rules for sorting a photo's pixels into kinds.

Kind numbers must match KIND in js/palette.js.
Each profile gives:
  classify(h, l, s, row) -> array of kinds, from per-pixel hue (degrees),
                            lightness, saturation and row position (0 = top)
  priority: {kind: share} letting a small but vivid kind claim a cell when it
            covers at least that share of it, so details survive downsizing
"""
import numpy as np

SKY, GOLD, LUPINE, POPPY, GRASS, SOIL, WATER, STONE, PATH = range(9)


def classify_meadow(h, l, s, row):
    kinds = np.full(h.shape, GRASS)
    kinds[(h >= 40) & (h < 72) & (s > 0.45) & (l > 0.4)] = GOLD
    kinds[(h >= 8) & (h < 40) & (s > 0.55) & (l > 0.35)] = POPPY
    kinds[(h >= 225) & (h < 300) & (s > 0.12)] = LUPINE
    kinds[(h >= 195) & (h < 228) & (row < 0.45)] = SKY
    kinds[(s < 0.2) & (l > 0.6)] = SOIL
    return kinds


def classify_terraces(h, l, s, row):
    bluish = (h >= 180) & (h < 250)
    kinds = np.full(h.shape, STONE)
    kinds[(h >= 55) & (h < 160) & (s > 0.12)] = GRASS
    kinds[(l > 0.62) & (row > 0.3)] = PATH
    kinds[(bluish | ((s < 0.25) & (l > 0.6))) & (row >= 0.13) & (row < 0.27)] = WATER
    kinds[(row < 0.13) & (bluish | (l > 0.62))] = SKY
    kinds[((h < 32) | (h > 340)) & (s > 0.55) & (row > 0.3)] = POPPY
    return kinds


PROFILES = {
    "meadow": {"classify": classify_meadow, "priority": {LUPINE: 0.2, POPPY: 0.1}},
    "terraces": {"classify": classify_terraces, "priority": {POPPY: 0.2, PATH: 0.4}},
}
