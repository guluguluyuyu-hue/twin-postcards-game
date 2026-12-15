# Twin Postcards

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/guluguluyuyu-hue/twin-postcards-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/guluguluyuyu-hue/twin-postcards-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game for the make.fun bounty **"Make the best spot the
difference game"** ($100 across 50 places). Two near-identical postcards sit
side by side — the original and its twin — and seven little lies are hiding
in each. Circle them all before the clock runs out.

![The Morning Bun Bakery: two differences circled on both postcards, five left to find](screenshots/1-start.jpg)

## The postcards

1. **Morning Bun Bakery** — a cat with a bow, a clock that cannot agree with
   itself, a cake missing its cherry, a bird that may or may not be at the
   window.
2. **Lantern Harbour** — dusk, a lighthouse, a boat whose sail changes its
   story, a gull that vanishes, a fish that stays under.
3. **Firefly Camp** — an owl in a scarf, a crescent moon that fills in, a
   marshmallow in peril, a lantern that goes out.

## How to play

- **Click either picture** to circle a difference. The coral ring and green
  tick appear on **both** postcards, and the big counter up top always says
  how many differences are left to find.
- **Chains pay.** Each find is 100 points plus a streak bonus that grows
  while you keep finding without a slip — and the chime rises with it.
- **Wrong clicks hurt:** −25 points, −3 seconds, streak gone, and the
  postcard shakes. Re-clicking an already-circled difference is forgiven.
- **Hints** (H, three per postcard, −40 points) draw a dashed gold ring
  around one unfound difference. The **magnifying lens** (L) zooms wherever
  your mouse hovers.
- **3:00 per postcard.** Leftover seconds convert to points; clean,
  hint-free solves earn three stars. Run out of time and the missed
  differences are revealed in dashed gold so you can learn the postcard.
- **Keyboard fully playable:** arrows move a crosshair, Tab switches
  picture, Enter marks, P pauses, R restarts, 1–3 jump between postcards,
  Esc returns to the title. Best score is remembered between visits.

Mouse, touch and keyboard; synthesized WebAudio sound (rising find chimes,
wrong-click buzz, hint sparkle, solved fanfare); zero network requests, zero
image files — every bakery cat, lighthouse, owl and firefly is drawn in
canvas code, and both panels animate from the same clock so motion can never
masquerade as a difference.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

The game is static files under `game/` (`game/index.html` plus ES modules in
`game/src/`, one job per file: `scenes.js` the three hand-drawn postcards and
their seven differences each, `world.js` the rules, `render.js` the table,
HUD, rings and overlays, `audio.js` synthesized sound, `input.js`,
`shots.js`, `selftest.js`).

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the
vendored `vendor/makefun-game.ts`. Screenshots are real renders of the game
staged via `?shot=start|play|end&seed=1` — each one mid-game, with rings on
the differences found, several still unfound, and the remaining counter up
top. `?selftest=1` plays the whole loop headlessly (every difference on both
panels, a wrong click, a hint, a timeout, all three postcards) and reports
PASS/FAIL.

Built for make.fun by @kakerushono — referral code `b55cwpv7` if you join and
build your own. MIT licensed; all names, scenes, art and sounds are original.
