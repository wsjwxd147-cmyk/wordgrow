# Wordgrow — Grow the Word, One Letter at a Time

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/wsjwxd147-cmyk/wordgrow/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/wsjwxd147-cmyk/wordgrow/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game. No install, no network: serve `game/` with
any static HTTP server and open `index.html` in desktop Chrome.

## The twist

The word itself grows. You start with a tiny 3-letter word (CAT, SUN, …). Every
turn, change **exactly one letter** to make a new real word:

- **🌱 GROW** — add one letter anywhere: SUN → SUNG, SONG → SONGS.
- **🔀 MORPH** — swap one letter: SUNG → SANG, SONG → LONG.

Reach any **8-letter word** before the 2-minute clock runs out and your flower
blooms. 🌸

## Rules

- A wrong guess costs one of your 3 seeds — and the game tells you exactly why
  it was wrong (not a word, two letters changed, word shrank, …), so you learn
  the rule instead of guessing.
- **HINT** reveals one good next word (−15 pts). **UNDO** steps back a move for
  free, so no dead end can trap you.
- **Scoring:** grow +10 per letter of the new word · morph +5 · win bonus +2 per
  second left · hint −15.
- **Controls:** type letters, **Enter** to grow · **H** hint · **U** undo ·
  **Esc** rules · mouse or keyboard.

## How to run

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Or any static server pointed at `game/`. The word list (`game/words.txt`,
~17,700 common English words, most common first) is fetched from the same
server; if it ever fails to load, a small embedded list takes over. Sounds are
synthesized with WebAudio — no audio files, no network requests anywhere.

## Layout

- `game/index.html` — the page and the how-to-play panel
- `game/styles.css` — garden palette and layout
- `game/words.txt` — the word list (data, frequency-ordered)
- `game/src/config.js` — tuning: clock, target length, scoring, seed words
- `game/src/random.js` — seeded random (seed words, hint variety)
- `game/src/wordlist.js` — loads the list, builds grow/morph moves, finds hint roads
- `game/src/moves.js` — judges one guess: grow, morph, or why it is wrong
- `game/src/round.js` — one round: score, seeds, clock, win/lose
- `game/src/render.js` — paints the board, ladder, tiles and overlays
- `game/src/sound.js` — synthesized WebAudio bleeps
- `game/src/shots.js` — stages the three screenshot scenes through real play
- `game/src/main.js` — boot, input, clock loop, `?shot=` staging

## Screenshots

Taken with headless Chromium from the game's own code (`?shot=` scenes in
`shots.json`): `1-how-to-play.png` (cover: rules + controls), `2-round-in-progress.png`
(a round in progress with the ladder and feedback), `3-bloomed.png` (end of a
round, the word bloomed to STATUTES).

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
