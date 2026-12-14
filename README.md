# Thornbanner Tactics

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Wwwxxxyy166/thornbanner-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Wwwxxxyy166/thornbanner-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

Four sworn blades against the creeping Gloom: hold the Thornwood Ford,
climb the Ember Hills, and fell the Thorn Revenant in its hollow.
An original turn-based tactics game that runs offline in a desktop
browser from plain static files — no build step, no assets, no network.
Every tree, wolf, thorn crown and damage number is drawn in code on
one canvas.

## How to play

Open `game/index.html` in Chrome (or serve the folder with
`node serve.ts` and visit <http://localhost:8080>).

- **Mouse:** click a hero, click a blue tile to move (the number is the
  terrain cost), then click a red-ringed foe to strike, a green-ringed
  ally to mend, or **Wait**. Heroes may also strike without moving,
  and a move can be undone before acting.
- **Keyboard:** `WASD`/arrows move the cursor, `Enter` selects and
  confirms, `Tab` cycles heroes, `U` undoes a move, `E` ends the turn,
  `R` restarts the map, `H` opens help.

## The warband

| Hero | Role |
| --- | --- |
| Ser Bramble, Thorn Knight | Armoured wall; adjacent allies gain +2 defence behind his shield |
| Wren, Briar Archer | Range 2–3 longbow, never point-blank; hills extend her reach |
| Asha, Ember Mage | Heavy burst that splashes foes beside the target |
| Lumen, Dawn Mender | Heals an ally for 10 instead of striking |

Against them: husk brutes that walk through your line, gloom wolves
that circle to the frail, spore slingers shooting from cover, a hex
acolyte that mends its own brood, and the Thorn Revenant itself.
The enemy scores every reachable tile — damage, killing blows, frail
targets and good cover all count — so it genuinely hunts your wounded.

## Terrain matters

Thornwood gives +2 defence but slows movement. High ground grants
+2 attack and +1 range to bow and spell. Old shrines shelter (+2
defence) and mend 4 HP at dawn. Rivers and crags cannot be crossed,
so the ford, the funnels between crags, and the twin shrines of the
hollow all shape the fight. Critical hits (15%) deal half again as
much; a combat forecast shows exact damage before you commit.

## Campaign

Three hand-made 10×8 maps, each ending in a rout. Heroes carry their
wounds between maps, mending 45% on the march. Win and lose screens,
a turn-order strip, a battle chronicle, damage numbers, projectiles
and tiny synth sound effects round it out.

## Layout

- `game/index.html` + `game/src/main.js` — the whole game
- `main.ts` — hands the game and screenshots in as a dossier
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `screenshots/` — real renders (`?shot=cover|enemy|boss|victory`
  stages each scene deterministically)

MIT licensed; see `LICENSE`.
