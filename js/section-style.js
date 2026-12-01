import { KIND } from "./palette.js";

// tint: the color ink lifts toward. shade: the atmosphere that deepens behind it.
// depth: how strongly that atmosphere gathers (open sky needs only a little).
export const SECTION_STYLE = {
  [KIND.sky]: { tint: [255, 255, 255], shade: "22, 52, 92", depth: 0.55, swatch: "#8cc3ee" },
  [KIND.goldfield]: { tint: [255, 246, 190], shade: "52, 44, 4", depth: 1, swatch: "#f2c912" },
  [KIND.lupine]: { tint: [238, 232, 255], shade: "34, 24, 72", depth: 1, swatch: "#8f7fe0" },
  [KIND.poppy]: { tint: [255, 228, 204], shade: "84, 30, 6", depth: 1, swatch: "#f07a1a" },
  [KIND.grass]: { tint: [230, 246, 200], shade: "18, 36, 10", depth: 1, swatch: "#6f9a3a" },
  [KIND.soil]: { tint: [255, 249, 238], shade: "60, 44, 32", depth: 1, swatch: "#e7dccb" },
  [KIND.water]: { tint: [232, 244, 252], shade: "14, 40, 64", depth: 0.9, swatch: "#7fb0cc" },
  [KIND.stone]: { tint: [255, 240, 222], shade: "46, 32, 20", depth: 1.1, swatch: "#9b7653" },
  [KIND.path]: { tint: [255, 250, 238], shade: "48, 40, 28", depth: 1.3, swatch: "#e9dfc8" },
};
