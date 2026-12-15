// Boot and the one loop. Mouse or touch clicks either postcard; the
// keyboard drives a crosshair (arrows, Tab switches picture, Enter marks).
// ?shot=start|play|end stages a screenshot frame and sets window.__shotReady;
// ?selftest=1 plays the whole loop headlessly and shows the verdict.
import { BEST_KEY, PANEL, PANELS } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { attachInput, buttonAt, panelAt } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { runSelfTest } from './selftest.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; }
  catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private window */ }
}

if (shot) {
  const { animT } = stageShot(shot, world);
  // Paint once synchronously (so even a screenshot taken before the first
  // animation frame shows the staged scene), then again on rAF.
  renderer.draw(world.state, { best: 0, animT });
  let painted = 0;
  const paint = () => {
    renderer.draw(world.state, { best: 0, animT });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else if (params.has('selftest')) {
  const result = runSelfTest();
  world.startGame();
  status.textContent = `Self-test ${result.pass ? 'passed' : 'failed'}.`;
  window.__selftest = result;
  const paint = () => {
    renderer.draw(world.state, {
      best: 0,
      animT: 4.2,
      banner: `SELF-TEST ${result.pass ? 'PASS' : 'FAIL'}\n${result.lines.filter((l) => l.startsWith('PASS')).length}/${result.lines.length} checks passed — full list in the console`,
    });
    requestAnimationFrame(paint);
  };
  console.log(result.lines.join('\n'));
  requestAnimationFrame(paint);
} else {
  runGame();
}

function runGame() {
  let best = readBest();
  let particles = [];
  let floaters = [];
  let last = performance.now();
  let animT = 0;

  const announce = (msg) => { status.textContent = msg; };

  function burst(cx, cy, colours, n = 22, speed = 190) {
    for (let i = 0; i < n; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.35 + Math.random() * 0.85);
      particles.push({
        x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70,
        r: 2.5 + Math.random() * 3.5, life: 0.9, maxLife: 0.9,
        colour: colours[i % colours.length],
      });
    }
  }

  function handleEvent(ev, panel = 0) {
    if (!ev) return;
    const s = world.state;
    if (ev.type === 'found') {
      audio.found(ev.streak);
      for (const p of PANELS) {
        burst(p.x + ev.diff.x, p.y + ev.diff.y, ['#ff6b5e', '#f2b63c', '#37c978', '#fff6e8'], 16, 160);
      }
      floaters.push({
        x: PANELS[panel].x + ev.diff.x, y: PANELS[panel].y + ev.diff.y - 48,
        text: `+${ev.points}`, life: 1.3, colour: '#ffd95e',
      });
      announce(s.message);
      if (ev.completed) {
        audio.complete();
        burst(640, 300, ['#ff6b5e', '#f2b63c', '#1f9e93', '#ff8fab', '#fff6e8'], 90, 330);
        if (s.score > best) { best = s.score; saveBest(best); }
      }
    } else if (ev.type === 'wrong') {
      audio.wrong();
      floaters.push({
        x: PANELS[panel].x + ev.x, y: PANELS[panel].y + ev.y - 34,
        text: '−25 · −3s', life: 1.1, colour: '#ff8a7a',
      });
      announce(s.message);
    } else if (ev.type === 'hint') {
      audio.hint(); announce(s.message);
    } else if (ev.type === 'timeout') {
      audio.timeout(); announce(s.message);
    } else if (ev.type === 'already' || ev.type === 'no-hint') {
      audio.click(); announce(s.message);
    } else {
      audio.click(); announce(s.message);
    }
  }

  function overlayAction() {
    const s = world.state;
    if (s.paused) handleEvent(world.togglePause());
    else if (s.screen === SCREEN_TITLE) handleEvent(world.startGame());
    else handleEvent(world.next());
  }

  function buttonAction(id) {
    const s = world.state;
    if (id === 'overlay') overlayAction();
    else if (id === 'hint') handleEvent(world.useHint());
    else if (id === 'lens') { s.lens = !s.lens; audio.click(); announce(s.lens ? 'Magnifying lens on.' : 'Lens off.'); }
    else if (id === 'pause') handleEvent(world.togglePause());
    else if (id === 'restart') { if (s.screen !== SCREEN_TITLE) handleEvent(world.restart()); }
    else if (id.startsWith('scene')) handleEvent(world.startScene(Number(id.slice(5)), false));
  }

  function onPointer(x, y) {
    audio.unlock();
    const s = world.state;
    const overlayVisible = s.screen !== SCREEN_PLAY || s.paused;
    const button = buttonAt(x, y, overlayVisible);
    if (button) { buttonAction(button); return; }
    if (overlayVisible) return;
    const hit = panelAt(x, y);
    if (hit) {
      s.crosshair.visible = false;
      handleEvent(world.mark(hit.panel, hit.x, hit.y), hit.panel);
    }
  }

  function onMove(x, y) {
    const hit = x < 0 ? null : panelAt(x, y);
    world.state.hover = hit;
    canvas.style.cursor = hit && world.state.screen === SCREEN_PLAY ? 'crosshair' : 'pointer';
  }

  function onKey(key, event) {
    const s = world.state;
    const k = key.toLowerCase();
    audio.unlock();
    if (key === 'Enter' || key === ' ') {
      if (s.screen !== SCREEN_PLAY || s.paused) { overlayAction(); return true; }
      if (s.crosshair.visible) {
        handleEvent(world.mark(s.crosshair.panel, s.crosshair.x, s.crosshair.y), s.crosshair.panel);
        return true;
      }
      return false;
    }
    if (key === 'Escape') {
      if (s.paused) handleEvent(world.togglePause());
      else if (s.screen === SCREEN_PLAY) handleEvent(world.toTitle());
      return true;
    }
    if (k === 'h') { handleEvent(world.useHint()); return true; }
    if (k === 'l') { buttonAction('lens'); return true; }
    if (k === 'p') { handleEvent(world.togglePause()); return true; }
    if (k === 'r' && s.screen !== SCREEN_TITLE) { handleEvent(world.restart()); return true; }
    if (k === 'n' && s.screen !== SCREEN_PLAY) { overlayAction(); return true; }
    if (['1', '2', '3'].includes(k)) { handleEvent(world.startScene(Number(k) - 1, false)); return true; }
    if (key === 'Tab' && s.screen === SCREEN_PLAY) {
      s.crosshair.panel = 1 - s.crosshair.panel;
      s.crosshair.visible = true;
      return true;
    }
    const step = event.shiftKey ? 42 : 16;
    const moves = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0],
      ArrowUp: [0, -step], ArrowDown: [0, step],
    };
    if (moves[key] && s.screen === SCREEN_PLAY && !s.paused) {
      const [dx, dy] = moves[key];
      s.crosshair.visible = true;
      s.crosshair.x = Math.max(8, Math.min(PANEL.w - 8, s.crosshair.x + dx));
      s.crosshair.y = Math.max(8, Math.min(PANEL.h - 8, s.crosshair.y + dy));
      return true;
    }
    return false;
  }

  attachInput(canvas, renderer.toLogical, { onPointer, onMove, onKey });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state.screen === SCREEN_PLAY && !world.state.paused) {
      world.togglePause();
      announce('Paused.');
    }
  });

  announce('Twin Postcards. Press Enter or click Start spotting.');
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!world.state.paused) animT += dt;
    const ev = world.tick(dt);
    if (ev) handleEvent(ev);
    particles = particles.filter((p) => (p.life -= dt) > 0);
    for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
    floaters = floaters.filter((f) => (f.life -= dt) > 0);
    for (const f of floaters) f.y -= 42 * dt;
    renderer.draw(world.state, { best, animT, particles, floaters });
  }
  requestAnimationFrame(frame);
}
