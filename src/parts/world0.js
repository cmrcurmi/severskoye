/* ------------------------------------------------------------------ the lie of the land: hills in the park, and rolling country beyond the estate */
const HILLS = [[-70, -175, 48, 9, 'Krasnaya Gorka'], [110, -125, 36, 7, 'The Pine Knoll'], [-20, -300, 62, 12, 'Lysaya Gora']];
/* the headquarters stands on ground levelled for it */
const HQS = [-26, 54, -246, -172]; const hqNear = (x, z) => Math.hypot(Math.max(HQS[0] - x, x - HQS[1], 0), Math.max(HQS[2] - z, z - HQS[3], 0));
function estH(x, z){ const q = hqNear(x, z); if (q <= 0) return 0; let h = 0; for (const [hx, hz, r, hh] of HILLS){ const d2 = (x - hx) ** 2 + (z - hz) ** 2; if (d2 < (r * 1.7) ** 2) h += hh * Math.exp(-d2 / (2 * (r * .5) ** 2)); } return q < 14 ? h * (q / 14) ** 2 * (3 - q / 7) : h; }
function outerH(x, z){ const m = Math.max(Math.abs(x), Math.abs(z)); if (m < 450) return 0; const ramp = Math.min(1, (m - 450) / 90);
  return Math.max(0, ramp * (6 + 5 * Math.sin(x * .011 + 1.3) * Math.cos(z * .009) + 3.5 * Math.sin((x + z) * .017) + 2 * Math.sin(x * .031 - z * .023))); }
function BASEH(x, z){ return estH(x, z) + outerH(x, z); }
const WORLD = { x0: -900, x1: 1000, z0: -960, z1: 650, regions: [] };
