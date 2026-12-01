import { KIND } from "./palette.js";

// Each landscape decides where the sections live: which kind of pixel each one
// settles into. To switch photos, run tools/make_grid.py and change ACTIVE.
const LANDSCAPES = {
  terraces: {
    grid: "terraces",
    sections: {
      greetings: KIND.sky,
      current: KIND.water,
      profile: KIND.path,
      work: KIND.grass,
      "work-more": KIND.grass,
      "tech-stack": KIND.stone,
    },
    hints: {
      start:
        "Welcome to my site. Please enjoy; the information is in the texture; the information is in the colors, in the lake, the path, the stone.",
      grown: "Ripples, terrace grass, paving stones, stacked walls, clouds",
    },
  },
  meadow: {
    grid: "meadow",
    sections: {
      greetings: KIND.sky,
      current: KIND.lupine,
      profile: KIND.soil,
      work: KIND.goldfield,
      "work-more": KIND.goldfield,
      "tech-stack": KIND.grass,
    },
    hints: {
      start: "Everything I've built is hidden in this field. Zoom in, or tap the purple, the gold, the green.",
      grown: "Purple flowers, gold sunbursts, grass, pebbles, clouds",
    },
  },
};

const ACTIVE = "terraces";

export const landscape = LANDSCAPES[ACTIVE];

export const gridUrls = (l) => [`assets/grids/${l.grid}-colors.png`, `assets/grids/${l.grid}-kinds.png`];

// Gives a section its home kind, and its name as the small line above its title.
export function placeInLandscape(section, l) {
  const kind = l.sections[section.id];
  if (kind === undefined) throw new Error(`Landscape "${l.grid}" has no place for section "${section.id}"`);
  return {
    ...section,
    kind,
    blocks: [{ type: "eyebrow", text: section.label }, ...section.blocks],
  };
}
