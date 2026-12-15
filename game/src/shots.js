// Screenshot staging behind ?shot=start|play|end. Each scene is reached by
// playing the real rules (marking real differences through world.mark), so
// the frame is exactly what a player mid-game sees: two near-identical
// pictures side by side, rings on the differences found, several still
// unfound, and the remaining counter up top. Animation time is frozen at a
// flattering phase so the same shot always renders the same frame.

function playTo(world, { scene, score, finds, elapsed, timeLeft, message }) {
  world.startScene(scene, false);
  const s = world.state;
  s.score = score;
  s.elapsed = elapsed;
  for (const id of finds) {
    const diff = world.scene().differences.find((d) => d.id === id);
    world.mark(finds.indexOf(id) % 2, diff.x, diff.y);
  }
  s.timeLeft = timeLeft;
  s.elapsed = elapsed;
  if (s.lastFound) s.lastFound.at = elapsed - 5; // rings settled, no pop mid-frame
  if (message) s.message = message;
}

export function stageShot(name, world) {
  if (name === 'play') {
    playTo(world, {
      scene: 1, score: 760, elapsed: 84, timeLeft: 96,
      finds: ['gull', 'stripe', 'sail'],
      message: 'Psst — look inside the dashed ring. (−40 pts)',
    });
    const s = world.state;
    const diff = world.scene().differences.find((d) => d.id === 'window');
    s.hintsLeft = 2;
    s.hintsUsed = 1;
    s.hint = { id: diff.id, x: diff.x, y: diff.y, until: s.elapsed + 2 };
    return { animT: 6.8 };
  }
  if (name === 'end') {
    playTo(world, {
      scene: 2, score: 1980, elapsed: 142, timeLeft: 38,
      finds: ['moon', 'scarf', 'tent-window', 'mushroom', 'lantern'],
      message: 'The lantern went out — 2 still hiding.',
    });
    return { animT: 9.1 };
  }
  playTo(world, {
    scene: 0, score: 0, elapsed: 26, timeLeft: 154,
    finds: ['bird', 'cherry'],
    message: 'The cake lost its cherry — 5 still hiding.',
  });
  return { animT: 4.2 };
}
