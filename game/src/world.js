// The rules of Twin Postcards, with no DOM in sight: three postcards, seven
// differences each, one clock. main.js feeds it clicks and keys, render.js
// paints state, selftest.js plays it headlessly. Every action returns an
// event object (or null) so the caller can play a sound and throw confetti
// without the rules knowing anything about either.
import {
  FIND_POINTS, HINTS_PER_SCENE, HINT_SECONDS, HINT_SCORE_COST, PANEL,
  STREAK_CAP, STREAK_STEP, TIME_BONUS_PER_SECOND, TIME_LIMIT,
  WRONG_MARK_SECONDS, WRONG_SCORE_PENALTY, WRONG_TIME_PENALTY,
} from './config.js';
import { SCENES } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_COMPLETE = 'complete';
export const SCREEN_TIMEOUT = 'timeout';
export const SCREEN_FINISHED = 'finished';

export function createWorld(random = Math.random) {
  const state = {
    screen: SCREEN_TITLE,
    paused: false,
    sceneIndex: 0,
    found: [],            // difference ids found on this postcard
    score: 0,
    sceneScore: 0,        // points earned on the current postcard
    streak: 0,
    bestStreak: 0,
    mistakes: 0,          // wrong clicks on this postcard
    totalMistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    timeLeft: TIME_LIMIT,
    elapsed: 0,           // seconds on this postcard (drives animations)
    totalTime: 0,
    message: 'Two postcards, seven little lies. Find them all.',
    lastFound: null,      // { id, x, y, points, at }
    lastWrong: null,      // { panel, x, y, at }
    hint: null,           // { id, x, y, until }
    stars: 0,             // earned on the just-finished postcard
    timeBonus: 0,
    lens: false,
    crosshair: { panel: 0, x: PANEL.w / 2, y: PANEL.h / 2, visible: false },
    hover: null,          // { panel, x, y } under the mouse, for the lens
  };

  const scene = () => SCENES[state.sceneIndex];
  const remaining = () => scene().differences.length - state.found.length;

  function startScene(index, keepScore) {
    state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
    state.screen = SCREEN_PLAY;
    state.paused = false;
    state.found = [];
    state.sceneScore = 0;
    state.streak = 0;
    state.mistakes = 0;
    state.hintsLeft = HINTS_PER_SCENE;
    state.hintsUsed = 0;
    state.timeLeft = TIME_LIMIT;
    state.elapsed = 0;
    state.lastFound = null;
    state.lastWrong = null;
    state.hint = null;
    state.stars = 0;
    state.timeBonus = 0;
    if (!keepScore) { state.score = 0; state.totalMistakes = 0; state.totalTime = 0; state.bestStreak = 0; }
    state.message = `${scene().name} — ${scene().differences.length} differences hiding in plain sight.`;
    return { type: 'scene', index: state.sceneIndex };
  }

  function finishScene() {
    state.timeBonus = Math.round(state.timeLeft) * TIME_BONUS_PER_SECOND;
    state.score += state.timeBonus;
    state.sceneScore += state.timeBonus;
    const slips = state.mistakes + state.hintsUsed;
    state.stars = slips === 0 ? 3 : slips <= 3 ? 2 : 1;
    state.screen = state.sceneIndex === SCENES.length - 1 ? SCREEN_FINISHED : SCREEN_COMPLETE;
    state.message = state.screen === SCREEN_FINISHED
      ? 'Every postcard solved. Sharp eyes, postmaster.'
      : `${scene().name} solved — every lie circled.`;
    return { type: 'complete', stars: state.stars, timeBonus: state.timeBonus, finished: state.screen === SCREEN_FINISHED };
  }

  /** A click (or keyboard mark) at scene x/y on panel 0 or 1. */
  function mark(panel, x, y) {
    if (state.screen !== SCREEN_PLAY || state.paused) return null;
    if (x < 0 || y < 0 || x > PANEL.w || y > PANEL.h) return null;
    // Nearest unfound difference whose ring contains the point wins, so
    // generous rings never steal a click meant for a neighbour.
    let best = null;
    let bestDist = Infinity;
    for (const diff of scene().differences) {
      if (state.found.includes(diff.id)) continue;
      const dist = Math.hypot(x - diff.x, y - diff.y);
      if (dist <= diff.r && dist < bestDist) { best = diff; bestDist = dist; }
    }
    if (best) {
      state.found.push(best.id);
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const points = FIND_POINTS + Math.min(STREAK_CAP, (state.streak - 1) * STREAK_STEP);
      state.score += points;
      state.sceneScore += points;
      state.lastFound = { id: best.id, x: best.x, y: best.y, points, at: state.elapsed };
      if (state.hint && state.hint.id === best.id) state.hint = null;
      state.message = remaining() === 0
        ? 'That was the last one!'
        : `${best.label} — ${remaining()} still hiding.`;
      if (remaining() === 0) {
        const done = finishScene();
        return { type: 'found', diff: best, points, streak: state.streak, ...done, completed: true };
      }
      return { type: 'found', diff: best, points, streak: state.streak };
    }
    // Clicking an already-circled difference is forgiven, not punished.
    for (const diff of scene().differences) {
      if (state.found.includes(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r) {
        state.message = `Already circled: ${diff.label.toLowerCase()}.`;
        return { type: 'already', diff };
      }
    }
    state.mistakes += 1;
    state.totalMistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - WRONG_SCORE_PENALTY);
    state.sceneScore = Math.max(0, state.sceneScore - WRONG_SCORE_PENALTY);
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
    state.lastWrong = { panel, x, y, at: state.elapsed };
    state.message = `Nope — those match. −${WRONG_SCORE_PENALTY} pts, −${WRONG_TIME_PENALTY}s.`;
    if (state.timeLeft <= 0) {
      state.screen = SCREEN_TIMEOUT;
      state.message = 'Time! The uncircled lies stay uncircled… this time.';
      return { type: 'timeout', wrong: true };
    }
    return { type: 'wrong', panel, x, y };
  }

  function useHint() {
    if (state.screen !== SCREEN_PLAY || state.paused) return null;
    if (state.hintsLeft <= 0) {
      state.message = 'No hints left on this postcard. Trust your eyes.';
      return { type: 'no-hint' };
    }
    const unfound = scene().differences.filter((d) => !state.found.includes(d.id));
    if (unfound.length === 0) return null;
    const diff = unfound[Math.floor(random() * unfound.length) % unfound.length];
    state.hintsLeft -= 1;
    state.hintsUsed += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - HINT_SCORE_COST);
    state.sceneScore = Math.max(0, state.sceneScore - HINT_SCORE_COST);
    state.hint = { id: diff.id, x: diff.x, y: diff.y, until: state.elapsed + HINT_SECONDS };
    state.message = `Psst — look inside the dashed ring. (−${HINT_SCORE_COST} pts)`;
    return { type: 'hint', diff };
  }

  /** Advance the clock. Returns a timeout event once, when time runs out. */
  function tick(dt) {
    if (state.screen !== SCREEN_PLAY || state.paused) return null;
    state.elapsed += dt;
    state.totalTime += dt;
    state.timeLeft -= dt;
    if (state.hint && state.elapsed > state.hint.until) state.hint = null;
    if (state.lastWrong && state.elapsed - state.lastWrong.at > WRONG_MARK_SECONDS) state.lastWrong = null;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = SCREEN_TIMEOUT;
      state.message = 'Time! The uncircled lies stay uncircled… this time.';
      return { type: 'timeout' };
    }
    return null;
  }

  /** Replay this postcard: its points come back off the total first, so
      restarting can never farm score. Earlier postcards keep theirs. */
  function restart() {
    state.score = Math.max(0, state.score - state.sceneScore);
    return startScene(state.sceneIndex, true);
  }

  function next() {
    if (state.screen === SCREEN_COMPLETE) return startScene(state.sceneIndex + 1, true);
    if (state.screen === SCREEN_FINISHED) return startScene(0, false);
    if (state.screen === SCREEN_TIMEOUT) return restart();
    return null;
  }

  return {
    state,
    scene,
    remaining,
    startScene,
    startGame: () => startScene(0, false),
    mark,
    useHint,
    restart,
    tick,
    next,
    togglePause() {
      if (state.screen !== SCREEN_PLAY) return null;
      state.paused = !state.paused;
      state.message = state.paused ? 'Paused. The postcards wait.' : 'Back to it.';
      return { type: state.paused ? 'pause' : 'resume' };
    },
    toTitle() {
      state.screen = SCREEN_TITLE;
      state.paused = false;
      state.message = 'Two postcards, seven little lies. Find them all.';
      return { type: 'title' };
    },
  };
}
