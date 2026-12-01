import { smoothstep } from "./math.js";

// Everything that changes with zoom is derived from one number: z = scale / fit.
export function phases(z) {
  return {
    reveal: smoothstep(1.12, 1.85, z),
    morph: smoothstep(1.15, 2.4, z),
  };
}
