/* ------------------------------------------------------------------ the lie of the land: hills in the park, and rolling country beyond the estate */
const HILLS = [[-70, -175, 48, 9, 'Krasnaya Gorka'], [110, -125, 36, 7, 'The Pine Knoll'], [-20, -300, 62, 12, 'Lysaya Gora']];
function estH(x, z){ let h = 0; for (const [hx, hz, r, hh] of HILLS){ const d2 = (x - hx) ** 2 + (z - hz) ** 2; if (d2 < (r * 1.7) ** 2) h += hh * Math.exp(-d2 / (2 * (r * .5) ** 2)); } return h; }
function outerH(x, z){ const m = Math.max(Math.abs(x), Math.abs(z)); if (m < 450) return 0; const ramp = Math.min(1, (m - 450) / 90);
  return Math.max(0, ramp * (6 + 5 * Math.sin(x * .011 + 1.3) * Math.cos(z * .009) + 3.5 * Math.sin((x + z) * .017) + 2 * Math.sin(x * .031 - z * .023))); }
function BASEH(x, z){ return estH(x, z) + outerH(x, z); }
const WORLD = { x0: -900, x1: 1000, z0: -960, z1: 650, regions: [] };
