// Geometry for a percussion staff: 5 lines plus 2 ledger lines above.
export const STAFF = {
  margin: 24,
  labelWidth: 78,
  clefWidth: 56,
  step: 40,
  halfSpace: 7,
  top: 92,
  bottomPadding: 52,
  linePositions: [0, 2, 4, 6, 8],
  ledgerPositions: [10, 12],
  beatsPerBar: 4,
};

export const staffLeft = () => STAFF.margin + STAFF.labelWidth;
export const notesLeft = () => staffLeft() + STAFF.clefWidth;
export const stepX = (step) => notesLeft() + step * STAFF.step + STAFF.step / 2;
// Position 12 (the top ledger line) sits at STAFF.top.
export const positionY = (position) => STAFF.top + (12 - position) * STAFF.halfSpace;

export function staffSize(steps) {
  const width = notesLeft() + steps * STAFF.step + STAFF.margin + 8;
  const height = positionY(0) + STAFF.bottomPadding;
  return { width, height };
}
