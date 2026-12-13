# komodo-tactics

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/EazyWhale-one/komodo-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/EazyWhale-one/komodo-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Komodo Tactics — Rimba Rumble.** An original 5v5 turn-based tactics game
set in the Flores jungle: Komodo squad (Brute, Rusa Ranger, Dukun Rimba,
Tombak Flores, Kancil Scout) vs Cendrawasih squad (Anoa, Ular Sanca,
Harimau Bayang, Kelelawar) on a 10×7 grid. Terrain matters — forest and
rock give cover, hills boost attack, swamps slow movement — and the central
Candi shrine wins the game if held for 4 rounds, or simply wipe out the
enemy. Every class has a special ability on a 3-round cooldown (tail-slam
AoE, heal aura, charge knockback, poison, smoke veil…), defenders
counterattack, and the enemy AI hunts your shrine holder. Synthesized
WebAudio SFX, floating damage numbers, battle log, desktop + touch.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` directly.
Everything is local static files, no network, no external assets.

## Play

- **Select:** click/tap a red unit · **Move:** click a green tile
- **Attack:** click an enemy marked ⚔ · **Special:** ✨ button (then click target if aimed)
- **Wait / End turn:** panel buttons · **Tab:** cycle units · **Space:** end turn
- **Pause:** P · **Mute:** M · **Restart:** R

## Layout

- `game/` — playable game (`index.html` + `src/`: world simulation + AI,
  rendering, audio, bootstrap/input)
- `main.ts` — make.fun hand-in program (Node 22, standard library only)
- `screenshots/` — 4 real Chrome renders (title, play, battle, victory)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Built as an entry for the make.fun “best turn-based tactics game” bounty
(`best-turn-based-tactics-game-20261213-1600`):
https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600
MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
