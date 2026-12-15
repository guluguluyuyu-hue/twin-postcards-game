// The three postcards, drawn entirely in canvas code — no image files, no
// network. Each scene is a function draw(ctx, altered, t): the left panel
// calls it with altered=false, the right with altered=true, and exactly the
// seven listed differences change (a colour, a missing bird, a moved hand…).
// Animation (clouds, waves, fireflies, a cat's tail) reads the same t for
// both panels, so motion can never masquerade as a difference.
// Coordinates are scene units inside one 580x500 panel.

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
}
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = fill; ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 3, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = cap; ctx.stroke();
}
function grad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}
function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad; const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function heart(ctx, x, y, s, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y, x - s * 0.7, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.4, y, x, y + s * 0.9);
  ctx.fillStyle = fill; ctx.fill();
}
/** Deterministic scatter (stars, wallpaper dots, fireflies) from a seed. */
function scatter(seed, n, w, h) {
  let a = seed | 0; const pts = [];
  for (let i = 0; i < n; i += 1) {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    a = (a + 0x6d2b79f5) | 0;
    t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    pts.push([u * w, v * h, u]);
  }
  return pts;
}

// ---------------------------------------------------------------- bakery
function drawBakery(ctx, A, t) {
  ctx.fillStyle = grad(ctx, 0, 500, [[0, '#fdeed3'], [0.7, '#f9dcbc'], [1, '#f3cda3']]);
  ctx.fillRect(0, 0, 580, 500);
  for (const [x, y] of scatter(11, 46, 580, 330)) circ(ctx, x, y, 3, 'rgba(217,164,105,0.35)');
  // floor + rug
  ctx.fillStyle = '#b5794e'; ctx.fillRect(0, 452, 580, 48);
  for (let x = 20; x < 580; x += 72) line(ctx, x, 452, x - 14, 500, 'rgba(90,52,28,0.45)', 3);
  ell(ctx, 290, 482, 190, 17, '#c65b4e'); ell(ctx, 290, 482, 150, 12, '#e08a6d');

  // window with morning sky (bird difference lives here)
  ctx.save();
  rr(ctx, 34, 54, 178, 222, 84); ctx.clip();
  ctx.fillStyle = grad(ctx, 54, 276, [[0, '#aee3f5'], [0.65, '#dff3e4'], [1, '#fdf0c0']]);
  ctx.fillRect(34, 54, 178, 222);
  circ(ctx, 76, 102, 26, '#ffd95e'); circ(ctx, 76, 102, 36, 'rgba(255,217,94,0.35)');
  const drift = Math.sin(t * 0.25) * 6;
  for (const [cx, cy, s] of [[150 + drift, 92, 1], [86 - drift, 158, 0.75]]) {
    ell(ctx, cx, cy, 30 * s, 13 * s, '#ffffff'); ell(ctx, cx + 18 * s, cy + 4 * s, 22 * s, 10 * s, '#ffffff');
    ell(ctx, cx - 20 * s, cy + 5 * s, 20 * s, 9 * s, '#ffffff');
  }
  ell(ctx, 60, 292, 130, 52, '#8fce7e'); ell(ctx, 200, 300, 120, 58, '#6fb964');
  for (const [x, y] of [[70, 252], [120, 266], [176, 250]]) { circ(ctx, x, y, 5, '#ff8fab'); circ(ctx, x, y, 2, '#fff3b0'); }
  if (!A) { // the bird, gone in the twin
    ell(ctx, 148, 122, 17, 12, '#4a7fb5', -0.25);
    circ(ctx, 162, 112, 9, '#5b93c9');
    poly(ctx, [[169, 112], [181, 116], [169, 120]], '#f2b63c');
    ell(ctx, 144, 120, 11, 7, '#35628f', -0.5);
    poly(ctx, [[133, 128], [118, 140], [138, 138]], '#35628f');
    circ(ctx, 165, 110, 2.2, '#22303f'); ell(ctx, 156, 120, 7, 5, '#cfe8f7');
  }
  ctx.restore();
  rr(ctx, 34, 54, 178, 222, 84); ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 9; ctx.stroke();
  line(ctx, 123, 58, 123, 272, '#8a5a3b', 6); line(ctx, 38, 176, 208, 176, '#8a5a3b', 6);
  rr(ctx, 24, 272, 198, 14, 6); ctx.fillStyle = '#a06a42'; ctx.fill();

  // chalk menu + clock (hands difference)
  rr(ctx, 232, 152, 96, 122, 8); ctx.fillStyle = '#33544f'; ctx.fill();
  rr(ctx, 232, 152, 96, 122, 8); ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#fdf6e3'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MENU', 280, 180);
  for (let i = 0; i < 4; i += 1) {
    line(ctx, 248, 198 + i * 18, 292, 198 + i * 18, 'rgba(253,246,227,0.75)', 3);
    circ(ctx, 306, 198 + i * 18, 3, '#f2b63c');
  }
  circ(ctx, 280, 100, 38, '#fffaf0'); circ(ctx, 280, 100, 38, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.arc(280, 100, 38, 0, TAU); ctx.strokeStyle = '#c65b4e'; ctx.lineWidth = 7; ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i * Math.PI) / 6;
    circ(ctx, 280 + Math.sin(a) * 29, 100 - Math.cos(a) * 29, i % 3 === 0 ? 3 : 1.8, '#7a5c48');
  }
  const hourA = A ? (4.15 / 12) * TAU : (10.15 / 12) * TAU;
  const minA = A ? (52 / 60) * TAU : (8 / 60) * TAU;
  line(ctx, 280, 100, 280 + Math.sin(hourA) * 19, 100 - Math.cos(hourA) * 19, '#2b2135', 5);
  line(ctx, 280, 100, 280 + Math.sin(minA) * 27, 100 - Math.cos(minA) * 27, '#2b2135', 3.5);
  circ(ctx, 280, 100, 4, '#c65b4e');

  // sign + shelves (jam-jar difference)
  rr(ctx, 362, 44, 184, 40, 10); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText('MORNING BUN', 454, 72);
  for (const sy of [168, 256]) {
    rr(ctx, 348, sy, 204, 11, 4); ctx.fillStyle = '#a06a42'; ctx.fill();
    poly(ctx, [[362, sy + 11], [362, sy + 30], [380, sy + 11]], '#8a5a3b');
    poly(ctx, [[538, sy + 11], [538, sy + 30], [520, sy + 11]], '#8a5a3b');
  }
  // shelf one: jars and a loaf
  const jar = (x, colour, lid) => {
    rr(ctx, x - 17, 124, 34, 44, 8); ctx.fillStyle = colour; ctx.fill();
    rr(ctx, x - 13, 114, 26, 12, 4); ctx.fillStyle = lid; ctx.fill();
    rr(ctx, x - 11, 136, 7, 24, 3); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
  };
  jar(386, '#f2a03c', '#c65b4e');
  jar(452, A ? '#8e5bb5' : '#d94f43', '#f2b63c'); // strawberry jam, or grape?
  jar(516, '#7fb069', '#33544f');
  ell(ctx, 420, 156, 20, 13, '#e0a458');
  for (const dx of [-9, 0, 9]) line(ctx, 420 + dx - 4, 148, 420 + dx + 4, 154, '#b5794e', 3);
  // shelf two: teapot, cups, books, plant
  ell(ctx, 392, 234, 24, 19, '#4a7fb5'); circ(ctx, 392, 214, 6, '#35628f');
  poly(ctx, [[414, 228], [432, 218], [416, 240]], '#4a7fb5');
  ctx.beginPath(); ctx.arc(368, 234, 12, Math.PI * 0.6, Math.PI * 1.5); ctx.strokeStyle = '#35628f'; ctx.lineWidth = 5; ctx.stroke();
  for (const [x, c] of [[448, '#ff8fab'], [478, '#f2b63c']]) {
    rr(ctx, x - 13, 230, 26, 24, 5); ctx.fillStyle = c; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 16, 242, 7, -1.2, 1.2); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke();
  }
  const bookCols = ['#c65b4e', '#1f9e93', '#f2b63c'];
  bookCols.forEach((c, i) => { rr(ctx, 508 + i * 13, 210 + (i % 2) * 4, 11, 46 - (i % 2) * 4, 2); ctx.fillStyle = c; ctx.fill(); });

  // bunting (middle-flag colour difference)
  ctx.beginPath(); ctx.moveTo(6, 8);
  ctx.quadraticCurveTo(290, 40, 574, 8);
  ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 3; ctx.stroke();
  const flagCols = ['#ff6b5e', '#f2b63c', '#1f9e93', '#ff8fab', '#4a7fb5', '#7fb069', '#ff6b5e', '#f2b63c', '#1f9e93', '#ff8fab', '#4a7fb5'];
  flagCols.forEach((c, i) => {
    const x = 34 + i * 51;
    const y = 10 + Math.sin((i / (flagCols.length - 1)) * Math.PI) * 15;
    const fill = i === 5 ? (A ? '#ff6b5e' : '#1f9e93') : c;
    poly(ctx, [[x - 17, y], [x + 17, y], [x, y + 34]], fill);
  });

  // counter
  rr(ctx, 26, 398, 528, 62, 8); ctx.fillStyle = '#2e7d74'; ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    rr(ctx, 48 + i * 130, 410, 104, 38, 6);
    ctx.strokeStyle = 'rgba(255,246,232,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  }
  rr(ctx, 16, 384, 548, 18, 8); ctx.fillStyle = '#a06a42'; ctx.fill();
  rr(ctx, 16, 384, 548, 7, 4); ctx.fillStyle = '#c08a5c'; ctx.fill();

  // plant on the counter (flower colour difference)
  poly(ctx, [[62, 384], [112, 384], [104, 348], [70, 348]], '#c65b4e');
  rr(ctx, 58, 340, 58, 12, 5); ctx.fillStyle = '#a84a3e'; ctx.fill();
  for (const [dx, dy, rot] of [[-24, -34, -0.7], [0, -46, 0], [24, -34, 0.7], [-13, -24, -0.4], [13, -24, 0.4]]) {
    ell(ctx, 87 + dx, 344 + dy, 10, 22, '#4e9a51', rot);
  }
  for (const [x, y] of [[62, 318], [112, 318]]) { circ(ctx, x, y, 8, '#ff8fab'); circ(ctx, x, y, 3, '#fff3b0'); }
  circ(ctx, 87, 300, 11, A ? '#f2b63c' : '#ff5e8a');
  circ(ctx, 87, 300, 4, '#fff3b0');

  // glass display case with cakes (cherry difference)
  rr(ctx, 132, 292, 238, 94, 14); ctx.fillStyle = 'rgba(190,230,240,0.35)'; ctx.fill();
  line(ctx, 132, 348, 370, 348, '#a06a42', 5);
  // big cake
  ell(ctx, 212, 356, 54, 8, '#d9d3c5');
  line(ctx, 212, 356, 212, 366, '#b8b0a0', 6);
  rr(ctx, 168, 314, 88, 40, 8); ctx.fillStyle = '#fff3e0'; ctx.fill();
  rr(ctx, 168, 314, 88, 17, 8); ctx.fillStyle = '#ff8fab'; ctx.fill();
  for (let i = 0; i < 5; i += 1) circ(ctx, 180 + i * 16, 333, 5.5, '#ff8fab');
  for (const dx of [-30, -15, 15, 30]) circ(ctx, 212 + dx, 344, 3, '#e8b4c8');
  if (!A) { circ(ctx, 212, 304, 11, '#d90429'); circ(ctx, 208, 300, 3.5, '#ff8fa3'); line(ctx, 212, 295, 221, 284, '#4e7a3a', 3); }
  else { ell(ctx, 212, 311, 17, 6, '#ffb3c6'); }
  // cupcakes + croissants
  for (const [x, c] of [[292, '#8e5bb5'], [330, '#1f9e93']]) {
    poly(ctx, [[x - 16, 348], [x + 16, 348], [x + 11, 322], [x - 11, 322]], '#e8c39e');
    circ(ctx, x, 318, 15, c); circ(ctx, x - 9, 326, 10, c); circ(ctx, x + 9, 326, 10, c);
    circ(ctx, x, 304, 5, '#d90429');
  }
  for (const x of [168, 216, 264, 318]) {
    ell(ctx, x, 372, 20, 11, '#e0a458', 0.15);
    line(ctx, x - 8, 364, x - 4, 378, '#b5794e', 3); line(ctx, x + 6, 364, x + 10, 378, '#b5794e', 3);
  }
  rr(ctx, 132, 292, 238, 94, 14); ctx.strokeStyle = 'rgba(122,90,59,0.85)'; ctx.lineWidth = 5; ctx.stroke();
  line(ctx, 160, 380, 220, 300, 'rgba(255,255,255,0.5)', 9);
  line(ctx, 196, 382, 238, 326, 'rgba(255,255,255,0.35)', 6);

  // mug with steam, between case and cat
  rr(ctx, 388, 352, 34, 32, 6); ctx.fillStyle = '#f2b63c'; ctx.fill();
  ctx.beginPath(); ctx.arc(428, 368, 10, -1.2, 1.2); ctx.strokeStyle = '#f2b63c'; ctx.lineWidth = 6; ctx.stroke();
  for (const dx of [-7, 7]) {
    ctx.beginPath();
    ctx.moveTo(405 + dx, 344);
    ctx.bezierCurveTo(398 + dx, 332, 412 + dx, 326, 405 + dx, 314 + Math.sin(t * 2 + dx) * 2);
    ctx.strokeStyle = 'rgba(160,140,120,0.65)'; ctx.lineWidth = 3.5; ctx.stroke();
  }

  // the bakery cat (bow colour difference)
  const sway = Math.sin(t * 1.6) * 7;
  ctx.beginPath();
  ctx.moveTo(516, 384);
  ctx.bezierCurveTo(552, 384, 554, 336, 532 + sway, 322);
  ctx.strokeStyle = '#e8913a'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(532 + sway, 322); ctx.lineTo(528 + sway, 310);
  ctx.strokeStyle = '#fff3e0'; ctx.lineWidth = 15; ctx.stroke();
  ell(ctx, 482, 362, 44, 30, '#f2a65a');           // body
  ell(ctx, 482, 372, 26, 20, '#fff3e0');           // belly
  ell(ctx, 452, 388, 17, 9, '#fff3e0'); ell(ctx, 512, 388, 17, 9, '#fff3e0'); // paws
  poly(ctx, [[448, 300], [452, 272], [474, 292]], '#f2a65a');  // ears
  poly(ctx, [[516, 300], [512, 272], [490, 292]], '#f2a65a');
  poly(ctx, [[455, 294], [457, 280], [468, 291]], '#ffb3c6');
  poly(ctx, [[509, 294], [507, 280], [496, 291]], '#ffb3c6');
  circ(ctx, 482, 314, 35, '#f6b26b');              // head
  for (const dx of [-16, 0, 16]) line(ctx, 482 + dx, 284, 482 + dx, 294, '#d97f2e', 4);
  ell(ctx, 482, 328, 17, 12, '#fff3e0');           // muzzle
  for (const dx of [-14, 14]) {                    // content closed eyes
    ctx.beginPath(); ctx.arc(482 + dx, 312, 7, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3.5; ctx.stroke();
  }
  poly(ctx, [[477, 322], [487, 322], [482, 329]], '#ff8fab');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i += 1) {
    line(ctx, 482 + s * 20, 324 + i * 5, 482 + s * 44, 318 + i * 7, 'rgba(90,58,34,0.55)', 2);
  }
  // bow on the right ear
  const bow = A ? '#1f9e93' : '#ff5e8a';
  poly(ctx, [[508, 286], [528, 274], [528, 298]], bow);
  poly(ctx, [[508, 286], [490, 274], [492, 298]], bow);
  circ(ctx, 508, 286, 6, A ? '#14746c' : '#d94f7a');
}

// ---------------------------------------------------------------- harbour
function drawHarbour(ctx, A, t) {
  ctx.fillStyle = grad(ctx, 0, 340, [[0, '#5b5f97'], [0.45, '#c97b84'], [0.8, '#f7b267'], [1, '#f9d976']]);
  ctx.fillRect(0, 0, 580, 500);
  for (const [x, y, u] of scatter(23, 34, 580, 150)) {
    if (y < 130) circ(ctx, x, y, 1.4 + u * 1.6, `rgba(255,246,220,${0.35 + u * 0.5})`);
  }
  circ(ctx, 252, 252, 44, '#ffd95e'); circ(ctx, 252, 252, 62, 'rgba(255,217,94,0.3)');
  const drift = Math.sin(t * 0.2) * 8;
  for (const [cx, cy, s, c] of [[120 + drift, 84, 1, 'rgba(255,214,196,0.9)'], [452 - drift, 66, 0.8, 'rgba(255,214,196,0.8)'], [372 + drift, 150, 0.65, 'rgba(247,178,103,0.75)']]) {
    ell(ctx, cx, cy, 42 * s, 15 * s, c); ell(ctx, cx + 26 * s, cy + 6 * s, 30 * s, 12 * s, c);
    ell(ctx, cx - 28 * s, cy + 7 * s, 26 * s, 11 * s, c);
  }
  // gulls (one missing in the twin)
  const gull = (x, y, s) => {
    ctx.beginPath(); ctx.arc(x - 13 * s, y, 13 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 13 * s, y, 13 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = '#fdf6e3'; ctx.lineWidth = 3.5 * s; ctx.lineCap = 'round'; ctx.stroke();
  };
  gull(196, 128, 0.8); gull(486, 122, 0.7); gull(408, 196, 0.6);
  if (!A) gull(318, 92, 1.15);

  // far hills + sea
  ell(ctx, 40, 348, 190, 46, '#6d6a9e'); ell(ctx, 560, 352, 170, 42, '#7d739e');
  ctx.fillStyle = grad(ctx, 322, 500, [[0, '#3d8fa8'], [0.5, '#2a6f8e'], [1, '#1d4e68']]);
  ctx.fillRect(0, 322, 580, 178);
  ell(ctx, 252, 352, 58, 9, 'rgba(255,217,94,0.55)');
  for (let i = 0; i < 26; i += 1) {
    const y = 344 + (i % 7) * 22;
    const x = ((i * 83 + Math.sin(t * 0.9 + i) * 7) % 580 + 580) % 580;
    line(ctx, x, y, x + 26 + (i % 3) * 10, y, 'rgba(220,245,250,0.5)', 3);
  }

  // lighthouse on its rock (stripe colour difference)
  poly(ctx, [[28, 392], [70, 338], [150, 338], [186, 392], [160, 410], [52, 410]], '#5d5570');
  poly(ctx, [[52, 410], [160, 410], [140, 428], [72, 428]], '#4a435c');
  const stripe = A ? '#1f9e93' : '#e5534b';
  poly(ctx, [[84, 348], [140, 348], [132, 150], [92, 150]], '#fdf6e3');
  ctx.save();
  poly(ctx, [[84, 348], [140, 348], [132, 150], [92, 150]], '#fdf6e3'); ctx.clip();
  ctx.fillStyle = stripe;
  ctx.fillRect(80, 196, 64, 40); ctx.fillRect(80, 282, 64, 40);
  ctx.fillStyle = 'rgba(43,33,53,0.14)'; ctx.fillRect(118, 150, 26, 198);
  ctx.restore();
  rr(ctx, 103, 252, 18, 26, 8); ctx.fillStyle = '#2b2135'; ctx.fill();
  circ(ctx, 112, 265, 5, '#ffd95e');
  rr(ctx, 100, 312, 24, 36, 10); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  rr(ctx, 82, 138, 60, 14, 5); ctx.fillStyle = '#2b2135'; ctx.fill();
  rr(ctx, 92, 104, 40, 36, 5); ctx.fillStyle = '#ffd95e'; ctx.fill();
  for (const dx of [-13, 0, 13]) line(ctx, 112 + dx, 104, 112 + dx, 140, '#2b2135', 4);
  poly(ctx, [[84, 104], [140, 104], [112, 76]], '#e5534b');
  circ(ctx, 112, 72, 6, '#e5534b');
  const beam = 0.16 + Math.sin(t * 0.7) * 0.05;
  poly(ctx, [[132, 122], [330, 84], [330, 150]], `rgba(255,233,160,${beam})`);

  // cottages on the right shore (window light difference)
  poly(ctx, [[392, 392], [430, 322], [580, 322], [580, 410], [440, 410]], '#4e7a5a');
  const cottage = (x, y, w, h, wall, roof) => {
    rr(ctx, x, y, w, h, 4); ctx.fillStyle = wall; ctx.fill();
    poly(ctx, [[x - 8, y + 4], [x + w + 8, y + 4], [x + w / 2, y - 34]], roof);
  };
  cottage(420, 286, 74, 62, '#fdf0d5', '#c65b4e');
  cottage(502, 268, 66, 80, '#f9dcc4', '#7a4a6e');
  rr(ctx, 532, 236, 14, 30, 3); ctx.fillStyle = '#8a5a3b'; ctx.fill();
  for (let i = 0; i < 3; i += 1) circ(ctx, 540 + i * 5, 226 - i * 13, 6 + i * 2.5, 'rgba(253,246,227,0.55)');
  // the window in question
  rr(ctx, 438, 306, 24, 28, 4); ctx.fillStyle = A ? '#33415c' : '#ffd95e'; ctx.fill();
  line(ctx, 450, 306, 450, 334, '#7a4a2e', 3); line(ctx, 438, 320, 462, 320, '#7a4a2e', 3);
  rr(ctx, 438, 306, 24, 28, 4); ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 3.5; ctx.stroke();
  rr(ctx, 518, 292, 20, 24, 4); ctx.fillStyle = '#ffd95e'; ctx.fill();
  line(ctx, 528, 292, 528, 316, '#7a4a2e', 3);
  rr(ctx, 522, 322, 22, 26, 9); ctx.fillStyle = '#5a3a5e'; ctx.fill();
  for (const [x, y] of [[414, 356], [500, 360], [556, 348]]) {
    circ(ctx, x, y, 13, '#3e6b4c'); circ(ctx, x + 12, y + 4, 10, '#4e7a5a');
  }

  // the little boat (sail pattern difference)
  const bob = Math.sin(t * 1.3) * 4;
  ctx.save(); ctx.translate(0, bob);
  line(ctx, 322, 236, 322, 398, '#7a4a2e', 6);
  poly(ctx, [[322, 236], [356, 246], [322, 258]], '#ff6b5e'); // pennant
  // main sail
  ctx.save();
  poly(ctx, [[330, 258], [330, 384], [404, 384]], '#fff6e8'); ctx.clip();
  ctx.fillStyle = '#fff6e8'; ctx.fillRect(328, 254, 80, 134);
  if (A) { ctx.fillStyle = '#ff6b5e'; for (let y = 278; y < 390; y += 30) ctx.fillRect(328, y, 80, 14); }
  else { circ(ctx, 356, 330, 17, '#f2b63c'); }
  ctx.restore();
  poly(ctx, [[330, 258], [330, 384], [404, 384]], 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.moveTo(330, 258); ctx.lineTo(330, 384); ctx.lineTo(404, 384); ctx.closePath();
  ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 3; ctx.stroke();
  // fore sail
  poly(ctx, [[314, 272], [314, 384], [262, 384]], '#fdeeda');
  ctx.beginPath(); ctx.moveTo(314, 272); ctx.lineTo(314, 384); ctx.lineTo(262, 384); ctx.closePath();
  ctx.strokeStyle = '#c9b896'; ctx.lineWidth = 3; ctx.stroke();
  // hull
  poly(ctx, [[244, 388], [420, 388], [394, 428], [272, 428]], '#c65b4e');
  poly(ctx, [[244, 388], [420, 388], [412, 402], [254, 402]], '#e08a6d');
  for (const x of [292, 332, 372]) { circ(ctx, x, 414, 8, '#fdf6e3'); circ(ctx, x, 414, 4.5, '#33415c'); }
  // skipper with a sou'wester
  circ(ctx, 300, 366, 13, '#f2c49b');
  ell(ctx, 300, 356, 19, 7, '#f2b63c'); rr(ctx, 288, 340, 24, 16, 7); ctx.fillStyle = '#f2b63c'; ctx.fill();
  rr(ctx, 286, 378, 28, 14, 6); ctx.fillStyle = '#1f9e93'; ctx.fill();
  ctx.restore();
  ell(ctx, 332, 436 + bob * 0.4, 96, 8, 'rgba(220,245,250,0.4)');

  // jumping fish (missing in the twin) + splash rings
  for (const [x, y, r] of [[205, 452, 26], [492, 462, 20]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(220,245,250,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  }
  if (!A) {
    ctx.save(); ctx.translate(205, 430); ctx.rotate(-0.5);
    ell(ctx, 0, 0, 26, 12, '#7fd1c0');
    poly(ctx, [[-24, 0], [-42, -13], [-42, 13]], '#3d9e8f');
    ell(ctx, 6, 3, 15, 7, '#d8f3ec');
    circ(ctx, 15, -4, 3.2, '#1d4e68');
    poly(ctx, [[-2, -10], [8, -20], [12, -9]], '#3d9e8f');
    ctx.restore();
    for (const [dx, dy] of [[-30, 16], [24, 20], [0, 26]]) circ(ctx, 205 + dx, 430 + dy, 3, '#dff6fa');
  }

  // buoy (colour difference)
  const buoyBob = Math.sin(t * 1.7 + 2) * 3;
  ctx.save(); ctx.translate(0, buoyBob);
  poly(ctx, [[474, 452], [510, 452], [500, 414], [484, 414]], A ? '#37c978' : '#e5534b');
  poly(ctx, [[478, 438], [506, 438], [502, 426], [482, 426]], '#fdf6e3');
  line(ctx, 492, 414, 492, 398, '#2b2135', 4);
  circ(ctx, 492, 392, 7, '#ffd95e');
  ctx.restore();

  // dock foreground (starfish difference)
  ctx.fillStyle = '#8a5a3b'; ctx.fillRect(0, 466, 580, 34);
  for (let x = 8; x < 580; x += 58) line(ctx, x, 466, x, 500, 'rgba(70,42,22,0.55)', 3);
  line(ctx, 0, 468, 580, 468, '#c08a5c', 4);
  for (const x of [40, 290, 540]) { rr(ctx, x - 9, 440, 18, 34, 5); ctx.fillStyle = '#6e452a'; ctx.fill(); }
  // crates, rope coil, bucket
  rr(ctx, 356, 424, 46, 44, 5); ctx.fillStyle = '#b5794e'; ctx.fill();
  line(ctx, 356, 424, 402, 468, '#8a5a3b', 4); line(ctx, 402, 424, 356, 468, '#8a5a3b', 4);
  rr(ctx, 404, 438, 38, 32, 5); ctx.fillStyle = '#a06a42'; ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.ellipse(150, 480 - i * 5, 30 - i * 6, 9 - i * 2, 0, 0, TAU);
    ctx.strokeStyle = '#d9b380'; ctx.lineWidth = 4; ctx.stroke();
  }
  poly(ctx, [[196, 466], [232, 466], [226, 432], [202, 432]], '#4a7fb5');
  ctx.beginPath(); ctx.arc(214, 432, 15, Math.PI, TAU); ctx.strokeStyle = '#33415c'; ctx.lineWidth = 3.5; ctx.stroke();
  ell(ctx, 214, 432, 13, 4.5, '#bfe6f2');
  if (!A) star(ctx, 92, 482, 17, '#ff9e5e', -Math.PI / 2 + 0.3);
  for (const [dx, dy] of [[-6, -4], [5, 2], [0, 8]]) if (!A) circ(ctx, 92 + dx, 482 + dy, 2, '#e07b39');
}

// ---------------------------------------------------------------- campsite
function drawCamp(ctx, A, t) {
  ctx.fillStyle = grad(ctx, 0, 500, [[0, '#1d2447'], [0.55, '#33406e'], [0.78, '#4a5a7d'], [1, '#5d6b7a']]);
  ctx.fillRect(0, 0, 580, 500);
  for (const [x, y, u] of scatter(37, 80, 580, 300)) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.4 + u * 20));
    circ(ctx, x, y * 0.92, 1.2 + u * 1.8, `rgba(255,246,220,${tw})`);
  }
  // moon (crescent vs full difference)
  circ(ctx, 492, 78, 52, 'rgba(253,240,190,0.18)');
  circ(ctx, 492, 78, 34, '#fdf0be');
  if (!A) circ(ctx, 512, 66, 30, '#232c52');
  else for (const [dx, dy, r] of [[-12, -8, 7], [10, 12, 9], [14, -16, 5], [-4, 18, 5]]) circ(ctx, 492 + dx, 78 + dy, r, '#ecd9a0');

  // pine layers
  const pine = (x, base, h, colour) => {
    rr(ctx, x - 5, base - 16, 10, 18, 3); ctx.fillStyle = '#4a3226'; ctx.fill();
    for (let i = 0; i < 3; i += 1) {
      const w = (h * 0.52) * (1 - i * 0.24);
      const y = base - 12 - i * h * 0.27;
      poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x, y - h * 0.42]], colour);
    }
  };
  for (const [x, h] of [[30, 190], [96, 150], [330, 170], [402, 140], [556, 200]]) pine(x, 372, h, '#27355c');
  // clearing
  ell(ctx, 290, 540, 420, 180, '#2e4a3e');
  ell(ctx, 290, 500, 330, 118, '#38604c');
  for (const [x, y, u] of scatter(41, 40, 560, 120)) {
    if (y > 18) line(ctx, 10 + x, 392 + y, 6 + x, 380 + y, 'rgba(120,190,140,0.5)', 2.5);
  }
  pine(52, 452, 250, '#1e3a30');
  pine(548, 466, 280, '#1e3a30');

  // string lights between the trees
  ctx.beginPath(); ctx.moveTo(58, 150); ctx.quadraticCurveTo(290, 226, 522, 138);
  ctx.strokeStyle = 'rgba(20,24,44,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  const bulbCols = ['#ffd95e', '#ff8fab', '#7fd1c0', '#f2b63c', '#ff6b5e'];
  for (let i = 0; i < 11; i += 1) {
    const u = (i + 0.5) / 11;
    const x = (1 - u) * (1 - u) * 58 + 2 * (1 - u) * u * 290 + u * u * 522;
    const y = (1 - u) * (1 - u) * 150 + 2 * (1 - u) * u * 226 + u * u * 138;
    const glow = 0.75 + Math.sin(t * 2.2 + i * 1.3) * 0.25;
    circ(ctx, x, y + 12, 11, `rgba(255,217,94,${0.22 * glow})`);
    line(ctx, x, y, x, y + 6, '#14182c', 3);
    circ(ctx, x, y + 12, 6, bulbCols[i % bulbCols.length]);
  }

  // tent (window shape difference)
  poly(ctx, [[66, 434], [178, 262], [292, 434]], '#e07b39');
  poly(ctx, [[178, 262], [292, 434], [214, 434]], '#c65f2a');
  line(ctx, 178, 262, 178, 434, '#a84e20', 4);
  poly(ctx, [[138, 434], [178, 336], [218, 434]], '#5a3220');       // door
  poly(ctx, [[178, 336], [218, 434], [192, 434]], '#7a4a2e');
  circ(ctx, 178, 254, 7, '#f2b63c');
  line(ctx, 178, 262, 96, 446, 'rgba(253,246,227,0.55)', 2.5);
  line(ctx, 178, 262, 262, 446, 'rgba(253,246,227,0.55)', 2.5);
  if (!A) { // round window
    circ(ctx, 120, 352, 21, '#ffd95e');
    ctx.beginPath(); ctx.arc(120, 352, 21, 0, TAU); ctx.strokeStyle = '#a84e20'; ctx.lineWidth = 5; ctx.stroke();
    line(ctx, 99, 352, 141, 352, '#a84e20', 3.5); line(ctx, 120, 331, 120, 373, '#a84e20', 3.5);
  } else {  // triangular window
    poly(ctx, [[120, 326], [146, 374], [94, 374]], '#ffd95e');
    ctx.beginPath(); ctx.moveTo(120, 326); ctx.lineTo(146, 374); ctx.lineTo(94, 374); ctx.closePath();
    ctx.strokeStyle = '#a84e20'; ctx.lineWidth = 5; ctx.stroke();
    line(ctx, 120, 326, 120, 374, '#a84e20', 3.5);
  }
  ell(ctx, 178, 442, 128, 13, 'rgba(10,20,16,0.35)');

  // owl on a branch (scarf colour difference)
  ctx.beginPath(); ctx.moveTo(580, 216);
  ctx.bezierCurveTo(516, 200, 476, 208, 420, 232);
  ctx.strokeStyle = '#4a3226'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  for (const [x, y] of [[540, 196], [500, 188], [452, 204]]) {
    ell(ctx, x, y, 15, 8, '#2e5a44', 0.5); ell(ctx, x + 12, y + 8, 13, 7, '#38604c', -0.4);
  }
  const blink = Math.sin(t * 0.9) > 0.96;
  ell(ctx, 462, 196, 27, 34, '#8a6248');                 // body
  ell(ctx, 462, 208, 17, 22, '#e8d3ae');                 // belly
  poly(ctx, [[440, 168], [444, 148], [458, 164]], '#8a6248'); // ear tufts
  poly(ctx, [[484, 168], [480, 148], [466, 164]], '#8a6248');
  circ(ctx, 462, 172, 24, '#a67c52');                    // head
  circ(ctx, 452, 172, 11, '#fdf6e3'); circ(ctx, 472, 172, 11, '#fdf6e3');
  if (blink) { line(ctx, 445, 172, 459, 172, '#2b2135', 3.5); line(ctx, 465, 172, 479, 172, '#2b2135', 3.5); }
  else { circ(ctx, 452, 172, 5.5, '#2b2135'); circ(ctx, 472, 172, 5.5, '#2b2135'); circ(ctx, 454, 170, 2, '#fff'); circ(ctx, 474, 170, 2, '#fff'); }
  poly(ctx, [[457, 182], [467, 182], [462, 190]], '#f2b63c');
  ell(ctx, 436, 202, 10, 22, '#75543c', 0.25); ell(ctx, 488, 202, 10, 22, '#75543c', -0.25); // wings
  const scarf = A ? '#1f9e93' : '#ff6b5e';
  rr(ctx, 438, 192, 48, 13, 6); ctx.fillStyle = scarf; ctx.fill();
  rr(ctx, 474, 202, 13, 30, 5); ctx.fillStyle = scarf; ctx.fill();
  line(ctx, 474, 224, 487, 224, 'rgba(255,246,232,0.7)', 3);
  for (const dx of [-11, 11]) { line(ctx, 462 + dx, 228, 462 + dx - 5, 238, '#f2b63c', 4); line(ctx, 462 + dx, 228, 462 + dx + 5, 238, '#f2b63c', 4); }

  // campfire (marshmallow difference) with log seats
  ell(ctx, 338, 458, 92, 16, 'rgba(10,20,16,0.4)');
  rr(ctx, 238, 440, 86, 20, 10); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  circ(ctx, 246, 450, 10, '#c9a06c'); circ(ctx, 246, 450, 5, '#a67c52');
  rr(ctx, 392, 444, 80, 19, 10); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  circ(ctx, 464, 453, 9.5, '#c9a06c'); circ(ctx, 464, 453, 4.5, '#a67c52');
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI;
    ell(ctx, 338 + Math.cos(a) * 52, 452 - Math.sin(a) * 10, 13, 9, '#6d6a7d');
  }
  line(ctx, 306, 450, 368, 432, '#5a3a22', 11); line(ctx, 368, 450, 308, 432, '#6e452a', 11);
  const flick = Math.sin(t * 9) * 3 + Math.sin(t * 23) * 1.6;
  circ(ctx, 338, 424, 44, 'rgba(255,158,64,0.22)');
  poly(ctx, [[312, 446], [338, 382 + flick], [364, 446]], '#f2762e');
  poly(ctx, [[322, 446], [338, 400 - flick], [356, 446]], '#f9a03f');
  poly(ctx, [[330, 446], [338, 418 + flick * 0.6], [348, 446]], '#ffd95e');
  for (let i = 0; i < 7; i += 1) {
    const u = ((t * 0.35 + i / 7) % 1);
    circ(ctx, 338 + Math.sin(i * 7 + t * 2) * 16 * u, 430 - u * 74, 2.6 - u * 1.4, `rgba(255,190,90,${0.9 - u * 0.8})`);
  }
  // toasting stick from the right log
  line(ctx, 428, 436, 382, 392, '#a67c52', 4);
  if (!A) { rr(ctx, 362, 378, 30, 24, 9); ctx.fillStyle = '#fff6e8'; ctx.fill(); ell(ctx, 377, 390, 15, 8, '#f3ddba'); }

  // backpack (patch shape difference)
  rr(ctx, 222, 404, 58, 72, 16); ctx.fillStyle = '#3d7ea6'; ctx.fill();
  rr(ctx, 222, 404, 58, 26, 13); ctx.fillStyle = '#2f6585'; ctx.fill();
  rr(ctx, 234, 440, 34, 30, 9); ctx.fillStyle = '#5b93c9'; ctx.fill();
  line(ctx, 222, 424, 214, 462, '#2f6585', 7); line(ctx, 280, 424, 288, 462, '#2f6585', 7);
  if (!A) star(ctx, 251, 455, 12, '#ffd95e');
  else heart(ctx, 251, 455, 11, '#ff6b5e');

  // lantern on a stump (lit vs unlit difference)
  rr(ctx, 446, 428, 48, 40, 7); ctx.fillStyle = '#7a4a2e'; ctx.fill();
  ell(ctx, 470, 428, 24, 8, '#c9a06c'); ell(ctx, 470, 428, 13, 4.5, '#a67c52');
  if (!A) circ(ctx, 470, 396, 42, 'rgba(255,217,94,0.28)');
  rr(ctx, 450, 372, 40, 52, 9); ctx.fillStyle = A ? '#5d6b7a' : '#ffd95e'; ctx.fill();
  rr(ctx, 450, 372, 40, 52, 9); ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 5; ctx.stroke();
  line(ctx, 470, 372, 470, 424, '#2b2135', 3.5);
  poly(ctx, [[444, 374], [496, 374], [482, 356], [458, 356]], '#2b2135');
  ctx.beginPath(); ctx.arc(470, 354, 10, Math.PI, TAU); ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 4; ctx.stroke();
  if (!A) { ell(ctx, 470, 400, 8, 14, '#fff3b0'); circ(ctx, 470, 406, 4, '#f2762e'); }

  // mushrooms (cap colour difference) + a sleeping fox
  const mushroom = (x, y, s, cap) => {
    rr(ctx, x - 7 * s, y - 22 * s, 14 * s, 24 * s, 6 * s); ctx.fillStyle = '#fdf0d5'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 20 * s, 24 * s, Math.PI, TAU); ctx.closePath();
    ctx.fillStyle = cap; ctx.fill();
    for (const [dx, dy, r] of [[-12, -30, 4.5], [2, -38, 5.5], [13, -28, 4]]) circ(ctx, x + dx * s, y + dy * s, r * s, '#fff6e8');
  };
  mushroom(60, 492, 1.1, A ? '#8e5bb5' : '#e5534b');
  mushroom(108, 498, 0.55, '#e5534b');
  mushroom(524, 494, 0.8, '#f2762e');
  // fox curled by the tent
  ell(ctx, 158, 468, 40, 19, '#e07b39');
  ctx.beginPath(); ctx.arc(180, 464, 26, 0.4, Math.PI * 1.55);
  ctx.strokeStyle = '#c65f2a'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
  circ(ctx, 130, 458, 17, '#f09a4e');
  poly(ctx, [[118, 448], [120, 430], [132, 444]], '#e07b39');
  poly(ctx, [[140, 446], [146, 430], [150, 448]], '#e07b39');
  ell(ctx, 122, 466, 10, 7, '#fff3e0');
  ctx.beginPath(); ctx.arc(132, 456, 5.5, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#5a3220'; ctx.lineWidth = 3; ctx.stroke();
  circ(ctx, 114, 464, 3.4, '#2b2135');

  // fireflies, identical in both panels
  for (let i = 0; i < 14; i += 1) {
    const [bx, by, u] = scatter(53 + i, 1, 540, 260)[0];
    const x = 20 + bx + Math.sin(t * 0.7 + i * 2.1) * 16;
    const y = 210 + by * 0.95 + Math.cos(t * 0.55 + i * 1.7) * 12;
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + u * 24));
    circ(ctx, x, y, 6, `rgba(220,255,150,${0.16 * glow})`);
    circ(ctx, x, y, 2.4, `rgba(235,255,170,${glow})`);
  }
}

export const SCENES = [
  {
    id: 'bakery',
    name: 'Postcard 1 · Morning Bun Bakery',
    short: 'Bakery',
    blurb: 'A cat, a clock and seven small lies before breakfast.',
    draw: drawBakery,
    differences: [
      { id: 'bunting', x: 289, y: 42, r: 34, label: 'The middle bunting flag changed colour' },
      { id: 'bird', x: 148, y: 120, r: 36, label: 'The window bird flew away' },
      { id: 'clock', x: 280, y: 100, r: 42, label: 'The clock tells a different time' },
      { id: 'jam', x: 452, y: 140, r: 36, label: 'Strawberry jam became grape' },
      { id: 'flower', x: 87, y: 302, r: 36, label: 'The counter flower changed colour' },
      { id: 'cherry', x: 212, y: 320, r: 38, label: 'The cake lost its cherry' },
      { id: 'bow', x: 508, y: 286, r: 34, label: "The cat's bow changed colour" },
    ],
  },
  {
    id: 'harbour',
    name: 'Postcard 2 · Lantern Harbour',
    short: 'Harbour',
    blurb: 'Dusk, a lighthouse, and a boat that cannot keep its story straight.',
    draw: drawHarbour,
    differences: [
      { id: 'gull', x: 318, y: 92, r: 38, label: 'One gull is missing' },
      { id: 'stripe', x: 112, y: 216, r: 40, label: 'The lighthouse stripes changed colour' },
      { id: 'sail', x: 362, y: 326, r: 46, label: 'The sail swapped its sun for stripes' },
      { id: 'window', x: 450, y: 320, r: 36, label: 'A cottage window went dark' },
      { id: 'fish', x: 205, y: 432, r: 40, label: 'The jumping fish stayed under' },
      { id: 'buoy', x: 492, y: 428, r: 38, label: 'The buoy changed colour' },
      { id: 'starfish', x: 92, y: 482, r: 34, label: 'The starfish wandered off the dock' },
    ],
  },
  {
    id: 'camp',
    name: 'Postcard 3 · Firefly Camp',
    short: 'Camp',
    blurb: 'One owl, one fox, and a marshmallow in peril.',
    draw: drawCamp,
    differences: [
      { id: 'moon', x: 492, y: 78, r: 42, label: 'The crescent moon filled in' },
      { id: 'scarf', x: 462, y: 200, r: 40, label: "The owl's scarf changed colour" },
      { id: 'tent-window', x: 120, y: 352, r: 40, label: 'The tent window changed shape' },
      { id: 'marshmallow', x: 377, y: 390, r: 36, label: 'The marshmallow vanished' },
      { id: 'mushroom', x: 60, y: 458, r: 40, label: 'The big mushroom changed colour' },
      { id: 'lantern', x: 470, y: 396, r: 42, label: 'The lantern went out' },
      { id: 'patch', x: 251, y: 455, r: 36, label: 'The backpack patch changed shape' },
    ],
  },
];
