const stagesFor = (hints) => [
  [1.12, hints.start],
  [1.85, "Something is written here…"],
  [3.2, hints.grown],
  [Infinity, "Up close now. Press 0 or click my name to step back"],
];

// Updates a live status line only when the zoom stage actually changes.
export function createHint(node, hints) {
  const stages = stagesFor(hints);
  let current = "";
  return function update(z) {
    const text = stages.find(([limit]) => z < limit)[1];
    if (text === current) return;
    current = text;
    node.textContent = text;
  };
}
