// Keep clear of the field's edges so the camera can center a section,
// and of the bottom where the dock sits.
const MARGIN = { x: 6, top: 6, bottom: 12 };
const GAP = 4;
const STEP = 2;

function summedArea(grid, kind) {
  const { cols, rows, kinds } = grid;
  const sat = new Float32Array((cols + 1) * (rows + 1));
  for (let y = 0; y < rows; y++) {
    let rowSum = 0;
    for (let x = 0; x < cols; x++) {
      rowSum += kinds[y * cols + x] === kind ? 1 : 0;
      sat[(y + 1) * (cols + 1) + x + 1] = sat[y * (cols + 1) + x + 1] + rowSum;
    }
  }
  return (x, y, w, h) => {
    const W = cols + 1;
    return sat[(y + h) * W + x + w] - sat[y * W + x + w] - sat[(y + h) * W + x] + sat[y * W + x];
  };
}

const overlaps = (a, b) =>
  a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;

function bestSpot(grid, count, size, taken) {
  const y0 = MARGIN.top;
  const y1 = grid.rows - size.h - MARGIN.bottom;
  let best = null;
  for (let y = y0; y <= y1; y += STEP) {
    for (let x = MARGIN.x; x <= grid.cols - size.w - MARGIN.x; x += STEP) {
      const spot = { x, y, ...size };
      if (taken.some((t) => overlaps(spot, t))) continue;
      const score = count(x, y, size.w, size.h) / (size.w * size.h);
      if (!best || score > best.score) best = { ...spot, score };
    }
  }
  if (!best) throw new Error(`No room in the field for a ${size.w}x${size.h} section`);
  return best;
}

// Greedily finds, for each section, the free window densest in its plant kind.
// Rarer kinds choose first so the common ones don't crowd them out.
export function placeSections(grid, sections) {
  const counters = new Map();
  const countFor = (kind) => {
    if (!counters.has(kind)) counters.set(kind, summedArea(grid, kind));
    return counters.get(kind);
  };
  const rarity = (kind) => countFor(kind)(0, 0, grid.cols, grid.rows);

  const order = [...sections].sort((a, b) => rarity(a.kind) - rarity(b.kind));
  const taken = [];
  order.forEach((section) => {
    const spot = bestSpot(grid, countFor(section.kind), section.size, taken);
    taken.push(spot);
    Object.assign(section, { x: spot.x, y: spot.y });
  });
  return sections;
}
