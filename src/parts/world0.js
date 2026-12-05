/* ------------------------------------------------------------------ the lie of the land: hills in the park, and rolling country beyond the estate */
const HILLS = [[-70, -175, 48, 9, 'Krasnaya Gorka'], [110, -125, 36, 7, 'The Pine Knoll'], [-20, -300, 62, 12, 'Lysaya Gora']];
/* the headquarters stands on ground levelled for it */
const HQS = [-26, 54, -246, -172]; const hqNear = (x, z) => Math.hypot(Math.max(HQS[0] - x, x - HQS[1], 0), Math.max(HQS[2] - z, z - HQS[3], 0));
function estH(x, z){ const q = hqNear(x, z); if (q <= 0) return 0; let h = 0; for (const [hx, hz, r, hh] of HILLS){ const d2 = (x - hx) ** 2 + (z - hz) ** 2; if (d2 < (r * 1.7) ** 2) h += hh * Math.exp(-d2 / (2 * (r * .5) ** 2)); } return q < 14 ? h * (q / 14) ** 2 * (3 - q / 7) : h; }
function outerH(x, z){ const m = Math.max(Math.abs(x), Math.abs(z)); if (m < 450) return 0; const ramp = Math.min(1, (m - 450) / 90);
  return Math.max(0, ramp * (6 + 5 * Math.sin(x * .011 + 1.3) * Math.cos(z * .009) + 3.5 * Math.sin((x + z) * .017) + 2 * Math.sin(x * .031 - z * .023))); }
function BASEH(x, z){ return estH(x, z) + outerH(x, z); }
/* inn is the sheet of country drawn finely round the estate; outside it the land goes on in coarser squares to the edge of the world */
const WORLD = { x0: -1640, x1: 1780, z0: -1660, z1: 1260, inn: [-900, 1000, -960, 650], regions: [] };
/* the fortress stands on a hill of its own, as high as the house, west of the drill ground, with a low valley between */
const FKR = { x: -430, z: 120, a: 130, b: 110, H: 9, x0: -640, x1: -226, z0: -78, z1: 312 };
const inFK = (x, z) => x > FKR.x0 && x < FKR.x1 && z > FKR.z0 && z < FKR.z1;

/* the armies behind the enemy camps (camps.js): x0, x1, z0, z1. No trees are planted here */
const ANX = { french: [-62, 186, -1212, -1112], poles: [1136, 1262, 46, 202], wolf: [-1142, -1058, 520, 622] };
const inAnx = (x, z) => { if (x > 48 && x < 72 && z > -1290 && z < -1205) return true; /* the road into the French camp from behind */ for (const k in ANX){ const r = ANX[k]; if (x > r[0] - 3 && x < r[1] + 3 && z > r[2] - 3 && z < r[3] + 3) return true; } return false; };
/* the three towns (towns.js), each on a level of its own; the ground is made in factions.js */
const TOWNS = [{ id: 'zav', x: -640, z: -440, y: 5, loy: 50, name: 'Ugodsky Zavod', hall: 'The Works Office', what: 'An ironworks of two furnaces, and the town round it.', blurb: 'An ironworks and the town that feeds it. The snow is black here, and so is the bread.' }, { id: 'spa', x: 420, z: 650, y: 5, loy: 58, name: 'Spas-Zagorye', hall: 'The Town Hall', what: 'A market town under a monastery wall.', blurb: 'Two hundred stalls, forty monks, and one set of scales.' }, { id: 'pol', x: 1080, z: -330, y: 5, loy: 34, name: 'Polotnyany', hall: 'The Mill Office', what: 'A linen mill of two hundred looms.', blurb: 'Linen laid out to bleach as far as the fence, and two hundred looms that never quite stop.' }];
const inTwn = (x, z, m = 0) => TOWNS.some(t => Math.abs(x - t.x) < 112 + m && Math.abs(z - t.z) < 107 + m);
/* the Stone (prison.js): the one mountain, and it is not in the geography of Kaluga. A spiral path, 52 m from turn to turn; between the turns the rock falls away. Heights are kept in a grid, which is also what is drawn */
const MTN = { x: -1240, z: -1240, R: 240, st: 2.5, n: 192, g: null };
const inMtn = (x, z, m = 0) => Math.abs(x - MTN.x) < MTN.R + m && Math.abs(z - MTN.z) < MTN.R + m;
/* where on its turn of the spiral a point is: 0 on the inner edge of the path, 1 at the inner edge of the next turn out */
function mtnTurn(x, z){ const dx = x - MTN.x, dz = z - MTN.z, q = (Math.hypot(dx, dz) + 52 * Math.atan2(dz, dx) / (2 * Math.PI)) / 52, n = Math.floor(q); return [n, q - n, n * 52 - 52 * Math.atan2(dz, dx) / (2 * Math.PI)]; }
const mtnPath = (x, z) => mtnTurn(x, z)[1] < .16;
function mtnRaw(x, z){ const dx = x - MTN.x, dz = z - MTN.z, r = Math.hypot(dx, dz), lin = q => Math.max(6, 132 - Math.max(0, q - 38) * .81); if (r < 36) return 132; const [n, v, ri] = mtnTurn(x, z), a = lin(ri), b = lin(ri + 52); let h; if (v < .16) h = a; else { const w = (v - .16) / .84, c = (1 - 2 * Math.abs(Math.sin(dx * .085 + Math.sin(dz * .06)))) * 4.2 + (1 - 2 * Math.abs(Math.sin(dz * .17 - dx * .11))) * 2.6 + Math.sin(dx * .5 + dz * .37) * .8; h = a + (b - a) * (w < .5 ? w * 1.5 : .75 + (w - .5) * .5) + c * Math.min(1, w * 5, (1 - w) * 5) * Math.min(1, (a - 6) / 12); } if (r < 40) h = 132 + (h - 132) * (r - 36) / 4; return Math.max(h, 6); }
