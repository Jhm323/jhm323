// Zoom-stage hints for the footer. At the full view the footer shows its
// resting text (the copyright); once you zoom, it says what's happening.
const stagesFor = (hints, restingText) => [
  [1.12, restingText],
  [1.85, "Something is written here…"],
  [3.2, hints.grown],
  [Infinity, "Up close now. Press 0 or click my name to step back"],
];

// Updates the line only when the zoom stage actually changes.
export function createHint(node, hints) {
  const stages = stagesFor(hints, node.textContent);
  let current = node.textContent;
  return function update(z) {
    const text = stages.find(([limit]) => z < limit)[1];
    if (text === current) return;
    current = text;
    node.textContent = text;
  };
}
