// Painting Twin Postcards: a plum table, two cream-bordered postcards side
// by side, and a HUD that always answers the only question that matters —
// how many are left? Found differences get a coral ring on BOTH pictures
// (with a green tick), the hint is a dashed gold ring, a wrong click is a
// red cross and a shake. Overlays (title / solved / time / paused) are
// cream cards over the dimmed pictures, never a separate page.
import {
  BUTTONS, DISPLAY_FONT, FONT, OVERLAY_BUTTON, PALETTE, PANEL, PANELS, VIEW,
} from './config.js';
import { SCENES } from './scenes.js';
import {
  SCREEN_COMPLETE, SCREEN_FINISHED, SCREEN_PLAY, SCREEN_TIMEOUT, SCREEN_TITLE,
} from './world.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
}
function text(ctx, str, x, y, { font = `600 16px ${FONT}`, fill = PALETTE.paper, align = 'left' } = {}) {
  ctx.font = font; ctx.fillStyle = fill; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function starShape(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad; const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1; let offsetX = 0; let offsetY = 0;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    offsetX = (canvas.width - VIEW.width * scale) / 2;
    offsetY = (canvas.height - VIEW.height * scale) / 2;
  }
  window.addEventListener('resize', resize);
  resize();

  function toLogical(clientX, clientY) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    return {
      x: (clientX * dpr - offsetX) / scale,
      y: (clientY * dpr - offsetY) / scale,
    };
  }

  function drawRing(x, y, r, pop) {
    const rad = r * pop;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU);
    ctx.strokeStyle = 'rgba(255,246,232,0.95)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU);
    ctx.strokeStyle = PALETTE.coral; ctx.lineWidth = 4.5; ctx.stroke();
    // green tick badge on the ring's shoulder
    const bx = x + rad * 0.72; const by = y - rad * 0.72;
    circ(ctx, bx, by, 12, PALETTE.good);
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, TAU);
    ctx.strokeStyle = '#fff6e8'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }

  function drawPanel(state, scene, panelIndex, animT) {
    const p = PANELS[panelIndex];
    // wrong-click shake on the panel that was clicked
    let shakeX = 0;
    if (state.lastWrong && state.lastWrong.panel === panelIndex) {
      const age = state.elapsed - state.lastWrong.at;
      if (age < 0.45) shakeX = Math.sin(age * 55) * 7 * (1 - age / 0.45);
    }
    ctx.save();
    ctx.translate(shakeX, 0);
    // postcard border + shadow
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    rr(ctx, p.x - 9, p.y - 9, PANEL.w + 18, PANEL.h + 18, 18);
    ctx.fillStyle = PALETTE.paper; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    // the picture itself
    ctx.save();
    rr(ctx, p.x, p.y, PANEL.w, PANEL.h, 10); ctx.clip();
    ctx.translate(p.x, p.y);
    scene.draw(ctx, panelIndex === 1, animT);
    ctx.restore();
    // markers, in scene coordinates
    ctx.save();
    rr(ctx, p.x, p.y, PANEL.w, PANEL.h, 10); ctx.clip();
    ctx.translate(p.x, p.y);
    for (const diff of scene.differences) {
      if (state.found.includes(diff.id)) {
        let pop = 1;
        if (state.lastFound && state.lastFound.id === diff.id) {
          const age = state.elapsed - state.lastFound.at;
          if (age < 0.4) pop = 1 + Math.sin((age / 0.4) * Math.PI) * 0.22;
        }
        drawRing(diff.x, diff.y, diff.r, pop);
      } else if (state.screen === SCREEN_TIMEOUT) {
        ctx.beginPath(); ctx.arc(diff.x, diff.y, diff.r, 0, TAU);
        ctx.setLineDash([8, 7]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.setLineDash([]);
        circ(ctx, diff.x + diff.r * 0.72, diff.y - diff.r * 0.72, 12, PALETTE.gold);
        text(ctx, '?', diff.x + diff.r * 0.72, diff.y - diff.r * 0.72 + 1,
          { font: `800 15px ${FONT}`, fill: PALETTE.ink, align: 'center' });
      }
    }
    if (state.hint && state.screen === SCREEN_PLAY) {
      const pulse = 1 + Math.sin(animT * 6) * 0.06;
      ctx.beginPath(); ctx.arc(state.hint.x, state.hint.y, 52 * pulse, 0, TAU);
      ctx.setLineDash([12, 9]); ctx.lineDashOffset = -animT * 36;
      ctx.strokeStyle = 'rgba(43,33,53,0.75)'; ctx.lineWidth = 8; ctx.stroke();
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4.5; ctx.stroke();
      ctx.setLineDash([]);
    }
    if (state.lastWrong && state.lastWrong.panel === panelIndex) {
      const age = state.elapsed - state.lastWrong.at;
      const alpha = Math.max(0, 1 - age / 0.9);
      const { x, y } = state.lastWrong;
      ctx.globalAlpha = alpha;
      for (const [dx, dy] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 17, y + dy * 17);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * 17, y + dy * 17);
        ctx.strokeStyle = '#e5322d'; ctx.lineWidth = 5; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (state.crosshair.visible && state.crosshair.panel === panelIndex && state.screen === SCREEN_PLAY) {
      const { x, y } = state.crosshair;
      ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU);
      ctx.strokeStyle = PALETTE.teal; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU);
      ctx.strokeStyle = 'rgba(255,246,232,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
      for (const [x1, y1, x2, y2] of [[x - 30, y, x - 12, y], [x + 12, y, x + 30, y], [x, y - 30, x, y - 12], [x, y + 12, x, y + 30]]) {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        ctx.strokeStyle = PALETTE.teal; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.stroke();
      }
      circ(ctx, x, y, 3, PALETTE.teal);
    }
    ctx.restore();
    // label chip
    const labelW = panelIndex === 0 ? 104 : 96;
    rr(ctx, p.x + 14, p.y + 14, labelW, 30, 15);
    ctx.fillStyle = panelIndex === 0 ? 'rgba(31,158,147,0.92)' : 'rgba(255,107,94,0.92)';
    ctx.fill();
    text(ctx, p.label, p.x + 14 + labelW / 2, p.y + 30,
      { font: `800 14px ${FONT}`, fill: '#ffffff', align: 'center' });
    ctx.restore();
  }

  function drawLens(state, scene, animT) {
    if (!state.lens || !state.hover || state.screen !== SCREEN_PLAY) return;
    const { panel, x, y } = state.hover;
    const p = PANELS[panel];
    const cx = p.x + x; const cy = p.y + y; const R = 84; const zoom = 1.8;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 18;
    circ(ctx, cx, cy, R, PALETTE.paper);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(cx, cy, R - 5, 0, TAU); ctx.clip();
    ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
    scene.draw(ctx, panel === 1, animT);
    for (const diff of scene.differences) {
      if (state.found.includes(diff.id)) drawRing(diff.x, diff.y, diff.r, 1);
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, R - 2, 0, TAU);
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.68, cy + R * 0.68); ctx.lineTo(cx + R * 1.08, cy + R * 1.08);
    ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
  }

  function statBox(x, label, value, colour) {
    rr(ctx, x, 20, 138, 72, 16);
    ctx.fillStyle = 'rgba(255,246,232,0.08)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,232,0.18)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, label, x + 69, 40, { font: `700 12px ${FONT}`, fill: PALETTE.muted, align: 'center' });
    text(ctx, value, x + 69, 70, { font: `800 30px ${FONT}`, fill: colour, align: 'center' });
  }

  function drawHud(state, scene, best, animT) {
    text(ctx, 'Twin Postcards', 34, 42,
      { font: `700 38px ${DISPLAY_FONT}`, fill: PALETTE.paper });
    text(ctx, scene.name, 36, 78, { font: `600 17px ${FONT}`, fill: PALETTE.gold });
    // the remaining counter: the biggest thing on the table
    const remaining = scene.differences.length - state.found.length;
    rr(ctx, 492, 14, 296, 84, 42);
    ctx.fillStyle = remaining === 0 ? PALETTE.good : PALETTE.coral; ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,232,0.85)'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(remaining), 562, 57, { font: `800 54px ${FONT}`, fill: '#ffffff', align: 'center' });
    text(ctx, remaining === 1 ? 'DIFFERENCE' : 'DIFFERENCES', 690, 42,
      { font: `800 19px ${FONT}`, fill: '#ffffff', align: 'center' });
    text(ctx, 'LEFT TO FIND', 690, 68, { font: `700 15px ${FONT}`, fill: 'rgba(255,255,255,0.85)', align: 'center' });
    statBox(806, 'SCORE', String(state.score), PALETTE.paper);
    const lowTime = state.timeLeft <= 30 && state.screen === SCREEN_PLAY;
    statBox(956, 'TIME', fmtTime(state.timeLeft),
      lowTime && Math.sin(animT * 8) > 0 ? '#ff8a7a' : PALETTE.paper);
    statBox(1106, state.streak >= 2 ? `STREAK ×${state.streak}` : 'BEST',
      state.streak >= 2 ? `+${100 + Math.min(90, (state.streak - 1) * 15)}` : String(Math.max(best, state.score)),
      state.streak >= 2 ? PALETTE.gold : PALETTE.muted);
  }

  function drawBottom(state, scene) {
    text(ctx, state.message, VIEW.width / 2, 630,
      { font: `600 17px ${FONT}`, fill: PALETTE.cream, align: 'center' });
    const labels = {
      hint: [`Hint × ${state.hintsLeft}`, 'H · −40 pts'],
      lens: [state.lens ? 'Lens on' : 'Lens', 'L'],
      pause: [state.paused ? 'Resume' : 'Pause', 'P'],
      restart: ['Restart', 'R'],
    };
    for (const b of BUTTONS) {
      const isScene = b.id.startsWith('scene');
      const sceneIdx = isScene ? Number(b.id.slice(5)) : -1;
      const active = (isScene && sceneIdx === state.sceneIndex)
        || (b.id === 'lens' && state.lens) || (b.id === 'pause' && state.paused);
      const disabled = b.id === 'hint' && (state.hintsLeft <= 0 || state.screen !== SCREEN_PLAY);
      rr(ctx, b.x, b.y, b.w, b.h, 14);
      ctx.fillStyle = active ? PALETTE.teal : 'rgba(255,246,232,0.1)';
      ctx.fill();
      ctx.strokeStyle = active ? PALETTE.teal : 'rgba(255,246,232,0.28)';
      ctx.lineWidth = 1.5; ctx.stroke();
      const main = isScene ? String(sceneIdx + 1) : labels[b.id][0];
      const sub = isScene ? SCENES[sceneIdx].short : labels[b.id][1];
      text(ctx, main, b.x + b.w / 2, b.y + 20,
        { font: `800 ${isScene ? 20 : 17}px ${FONT}`, fill: disabled ? PALETTE.muted : '#ffffff', align: 'center' });
      text(ctx, sub, b.x + b.w / 2, b.y + 40,
        { font: `600 12px ${FONT}`, fill: disabled ? PALETTE.muted : 'rgba(255,246,232,0.75)', align: 'center' });
    }
    // found progress, centre of the bar
    text(ctx, `FOUND ${state.found.length} / ${scene.differences.length}`, 838, 654,
      { font: `800 14px ${FONT}`, fill: PALETTE.muted, align: 'center' });
    scene.differences.forEach((diff, i) => {
      const x = 748 + i * 30;
      const got = state.found.includes(diff.id);
      circ(ctx, x, 680, 10, got ? PALETTE.good : 'rgba(255,246,232,0.16)');
      if (got) {
        ctx.beginPath();
        ctx.moveTo(x - 4.5, 680.5); ctx.lineTo(x - 1, 684); ctx.lineTo(x + 5, 676.5);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      }
    });
    text(ctx, 'Click either picture to circle a difference · Arrows + Enter mark by keyboard · Esc for title',
      VIEW.width / 2, 708, { font: `500 13px ${FONT}`, fill: 'rgba(169,155,192,0.9)', align: 'center' });
  }

  function overlayCard(state, scene, best) {
    ctx.fillStyle = 'rgba(24,16,36,0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const card = { x: 330, y: 104, w: 620, h: 452 };
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
    rr(ctx, card.x, card.y, card.w, card.h, 26);
    ctx.fillStyle = PALETTE.paper; ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    // airmail edge
    ctx.save(); rr(ctx, card.x, card.y, card.w, card.h, 26); ctx.clip();
    for (let x = card.x - 20; x < card.x + card.w + 20; x += 44) {
      ctx.save(); ctx.translate(x, card.y); ctx.rotate(0.6);
      ctx.fillStyle = (x / 44) % 2 === 0 ? PALETTE.coral : '#4a7fb5';
      ctx.fillRect(0, -16, 22, 16); ctx.restore();
      ctx.save(); ctx.translate(x, card.y + card.h); ctx.rotate(0.6);
      ctx.fillStyle = (x / 44) % 2 === 0 ? '#4a7fb5' : PALETTE.coral;
      ctx.fillRect(0, 0, 22, 16); ctx.restore();
    }
    ctx.restore();

    const cx = VIEW.width / 2;
    const ink = PALETTE.ink;
    const soft = '#6d5f7d';
    let buttonLabel = 'Start spotting';
    if (state.screen === SCREEN_TITLE) {
      text(ctx, 'Twin Postcards', cx, 168, { font: `700 54px ${DISPLAY_FONT}`, fill: ink, align: 'center' });
      text(ctx, 'Two near-identical postcards. Seven little lies in each.', cx, 212,
        { font: `600 19px ${FONT}`, fill: soft, align: 'center' });
      const rows = [
        'Click either picture to circle a difference — rings appear on both.',
        'Wrong clicks cost 25 points and 3 seconds. Chains pay bonus points.',
        'Three hints per postcard, a magnifying lens, and 3:00 on the clock.',
      ];
      rows.forEach((row, i) => text(ctx, row, cx, 256 + i * 32,
        { font: `500 17.5px ${FONT}`, fill: ink, align: 'center' }));
      SCENES.forEach((s, i) => {
        const y = 372 + i * 30;
        circ(ctx, cx - 196, y, 12, [PALETTE.coral, '#4a7fb5', PALETTE.teal][i]);
        text(ctx, String(i + 1), cx - 196, y + 1, { font: `800 13px ${FONT}`, fill: '#fff', align: 'center' });
        const shortLines = [
          'Morning Bun Bakery — a cat, a clock, a missing cherry.',
          'Lantern Harbour — a lighthouse and a vanishing gull.',
          'Firefly Camp — an owl, a fox, a marshmallow in peril.',
        ];
        text(ctx, shortLines[i], cx - 172, y,
          { font: `500 16px ${FONT}`, fill: soft });
      });
      if (best > 0) text(ctx, `Best score so far: ${best}`, cx, 478 - 26,
        { font: `700 15px ${FONT}`, fill: PALETTE.tealDark, align: 'center' });
    } else if (state.paused) {
      text(ctx, 'Paused', cx, 196, { font: `700 48px ${DISPLAY_FONT}`, fill: ink, align: 'center' });
      text(ctx, 'The clock is stopped. The lies wait patiently.', cx, 248,
        { font: `500 18px ${FONT}`, fill: soft, align: 'center' });
      text(ctx, `${scene.name} · ${state.found.length} of ${scene.differences.length} found · ${fmtTime(state.timeLeft)} left`,
        cx, 300, { font: `600 17px ${FONT}`, fill: ink, align: 'center' });
      buttonLabel = 'Resume';
    } else if (state.screen === SCREEN_TIMEOUT) {
      text(ctx, "Time's up!", cx, 188, { font: `700 48px ${DISPLAY_FONT}`, fill: ink, align: 'center' });
      text(ctx, `You found ${state.found.length} of ${scene.differences.length} on ${scene.short}.`, cx, 240,
        { font: `600 19px ${FONT}`, fill: soft, align: 'center' });
      text(ctx, 'The dashed gold rings show where the rest were hiding.', cx, 274,
        { font: `500 17px ${FONT}`, fill: soft, align: 'center' });
      text(ctx, `Score ${state.score}`, cx, 332, { font: `800 30px ${FONT}`, fill: ink, align: 'center' });
      buttonLabel = 'Try this postcard again';
    } else {
      const finished = state.screen === SCREEN_FINISHED;
      text(ctx, finished ? 'All postcards solved!' : `${scene.short} solved!`, cx, 176,
        { font: `700 46px ${DISPLAY_FONT}`, fill: ink, align: 'center' });
      for (let i = 0; i < 3; i += 1) {
        starShape(ctx, cx - 64 + i * 64, 240, 30, i < state.stars ? PALETTE.gold : '#e3d5bd');
      }
      const rows = [
        [`Postcard points`, String(state.sceneScore - state.timeBonus)],
        [`Time bonus (${fmtTime(state.timeLeft)} left)`, `+${state.timeBonus}`],
        [`Wrong clicks · hints used`, `${state.mistakes} · ${state.hintsUsed}`],
        [`Best streak`, `×${Math.max(state.bestStreak, state.streak)}`],
        [finished ? 'FINAL SCORE' : 'Score so far', String(state.score)],
      ];
      rows.forEach(([label, value], i) => {
        const y = 296 + i * 32;
        const last = i === rows.length - 1;
        text(ctx, label, cx - 190, y, { font: `${last ? 800 : 500} ${last ? 19 : 17}px ${FONT}`, fill: last ? ink : soft });
        text(ctx, value, cx + 190, y, { font: `800 ${last ? 24 : 17}px ${FONT}`, fill: ink, align: 'right' });
      });
      if (finished && best > 0) {
        text(ctx, state.score >= best ? 'A new best score!' : `Best score: ${best}`, cx, 468 - 22,
          { font: `700 15px ${FONT}`, fill: PALETTE.tealDark, align: 'center' });
      }
      buttonLabel = finished ? 'Play again' : 'Next postcard →';
    }

    const b = OVERLAY_BUTTON;
    rr(ctx, b.x, b.y, b.w, b.h, 32);
    ctx.fillStyle = PALETTE.coral; ctx.fill();
    ctx.strokeStyle = PALETTE.coralDark; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, buttonLabel, b.x + b.w / 2, b.y + b.h / 2 + 1,
      { font: `800 22px ${FONT}`, fill: '#ffffff', align: 'center' });
  }

  function draw(state, { best = 0, animT = 0, particles = [], floaters = [], banner = null } = {}) {
    const scene = SCENES[state.sceneIndex];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.plumDeep;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    bg.addColorStop(0, '#3a2a4d'); bg.addColorStop(1, '#241a33');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    for (let i = 0; i < 60; i += 1) {
      const x = ((i * 197) % 1280); const y = ((i * 131) % 720);
      circ(ctx, x, y, 2, 'rgba(255,246,232,0.07)');
    }

    drawHud(state, scene, best, animT);
    drawPanel(state, scene, 0, animT);
    drawPanel(state, scene, 1, animT);
    drawLens(state, scene, animT);
    drawBottom(state, scene);

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      circ(ctx, p.x, p.y, p.r, p.colour);
    }
    ctx.globalAlpha = 1;
    for (const f of floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      text(ctx, f.text, f.x, f.y, { font: `800 24px ${FONT}`, fill: f.colour, align: 'center' });
    }
    ctx.globalAlpha = 1;

    if (state.screen !== SCREEN_PLAY || state.paused) overlayCard(state, scene, best);
    if (banner) {
      rr(ctx, 240, 300, 800, 120, 20);
      ctx.fillStyle = 'rgba(24,16,36,0.92)'; ctx.fill();
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3; ctx.stroke();
      banner.split('\n').forEach((row, i) => {
        text(ctx, row, VIEW.width / 2, 348 + i * 34,
          { font: `700 ${i === 0 ? 30 : 17}px ${FONT}`, fill: PALETTE.paper, align: 'center' });
      });
    }
  }

  return { draw, toLogical, resize };
}
