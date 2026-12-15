// Headless play-through of the whole loop, behind ?selftest=1 (and runnable
// in Node: it touches no DOM). It marks every difference on both panels,
// takes a wrong click and a hint on purpose, times a postcard out, pauses,
// and finishes all three postcards — then reports PASS/FAIL per check.
import { PANEL, TIME_LIMIT } from './config.js';
import { SCENES } from './scenes.js';
import {
  createWorld, SCREEN_COMPLETE, SCREEN_FINISHED, SCREEN_PLAY, SCREEN_TIMEOUT,
} from './world.js';

export function runSelfTest() {
  const lines = [];
  const check = (name, ok) => lines.push(`${ok ? 'PASS' : 'FAIL'}  ${name}`);

  check('three postcards', SCENES.length === 3);
  for (const scene of SCENES) {
    const ids = new Set(scene.differences.map((d) => d.id));
    check(`${scene.short}: 7 unique differences`, scene.differences.length === 7 && ids.size === 7);
    check(
      `${scene.short}: every difference inside the panel`,
      scene.differences.every((d) => d.x > 0 && d.x < PANEL.w && d.y > 0 && d.y < PANEL.h && d.r >= 30),
    );
  }

  const world = createWorld(() => 0);
  world.startGame();
  check('starts on postcard 1 in play', world.state.screen === SCREEN_PLAY && world.remaining() === 7);

  const [first, second] = SCENES[0].differences;
  const ev1 = world.mark(0, first.x, first.y);
  check('click on the original finds it', ev1?.type === 'found' && world.remaining() === 6);
  const scoreAfterFind = world.state.score;
  const again = world.mark(1, first.x, first.y);
  check('re-clicking a circled difference is forgiven', again?.type === 'already' && world.state.score === scoreAfterFind);
  const ev2 = world.mark(1, second.x, second.y);
  check('click on the twin finds it too, streak grows', ev2?.type === 'found' && world.state.streak === 2);

  const beforeWrong = { score: world.state.score, time: world.state.timeLeft };
  const wrong = world.mark(0, PANEL.w / 2, PANEL.h - 6);
  check('wrong click costs points, time and streak',
    wrong?.type === 'wrong' && world.state.score < beforeWrong.score
    && world.state.timeLeft < beforeWrong.time && world.state.streak === 0);

  const hintEv = world.useHint();
  check('hint points at an unfound difference',
    hintEv?.type === 'hint' && !world.state.found.includes(hintEv.diff.id) && world.state.hintsLeft === 2);

  world.togglePause();
  const pausedMark = world.mark(0, SCENES[0].differences[2].x, SCENES[0].differences[2].y);
  const pausedTick = world.tick(10);
  check('pause blocks marking and the clock', pausedMark === null && pausedTick === null && world.state.timeLeft > TIME_LIMIT - 30);
  world.togglePause();

  // Finish postcard 1, then 2, then 3 — alternating panels as a player would.
  let guard = 0;
  while (world.state.screen !== SCREEN_FINISHED && guard < 60) {
    guard += 1;
    if (world.state.screen === SCREEN_COMPLETE) { world.next(); continue; }
    const diff = world.scene().differences.find((d) => !world.state.found.includes(d.id));
    if (!diff) break;
    world.mark(guard % 2, diff.x, diff.y);
  }
  check('all three postcards can be finished', world.state.screen === SCREEN_FINISHED);
  check('finishing earns stars and a time bonus', world.state.stars >= 1 && world.state.timeBonus > 0);
  check('total score is substantial', world.state.score > 2000);

  const timed = createWorld(() => 0.5);
  timed.startGame();
  const timeoutEv = timed.tick(TIME_LIMIT + 1);
  check('running out of time ends the postcard', timeoutEv?.type === 'timeout' && timed.state.screen === SCREEN_TIMEOUT);
  timed.next();
  check('retry after timeout restarts the same postcard',
    timed.state.screen === SCREEN_PLAY && timed.state.sceneIndex === 0 && timed.remaining() === 7);

  const pass = lines.every((l) => l.startsWith('PASS'));
  return { pass, lines };
}
