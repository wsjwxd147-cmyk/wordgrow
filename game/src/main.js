// Boot and the one loop: input is read as it happens, the clock ticks while a
// round is playing, and the renderer paints what is there. The game moves between
// three screens: title (how to play), play, and round over.
//
// ?seed=N fixes the seed word and the hint variety. ?shot=start|play|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, LIVES, SEED_WORDS, TARGET_LENGTH } from './config.js';
import { createRandom, pickOne } from './random.js';
import { loadWordList } from './wordlist.js';
import { createRound } from './round.js';
import { hideOverlay, render, showOver, showTitle } from './render.js';
import { playBad, playClick, playGood, playWin } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const random = createRandom(seed);
const status = document.getElementById('status');
const guessInput = document.getElementById('guess');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function announce(message) {
  status.textContent = message;
}

async function main() {
  const loaded = await loadWordList();
  // The embedded fallback list only guarantees a road from CAT, so a failed
  // words.txt fetch plays CAT; the full list plays any seed word.
  const dealSeed = () => (loaded.fromFile ? pickOne(random, SEED_WORDS) : 'cat');

  let best = readBest();
  let screen = 'title';
  let round = createRound(dealSeed(), random);

  function paint() {
    render(round.state, best);
    if (screen === 'title') showTitle(best);
    else if (screen === 'over') showOver(round.state, best);
    else hideOverlay();
  }

  function startRound() {
    round = createRound(dealSeed(), random);
    screen = 'play';
    paint();
    guessInput.value = '';
    guessInput.focus();
    announce(`Playing. Grow ${round.state.seed.toUpperCase()} to ${TARGET_LENGTH} letters. ${LIVES} seeds.`);
  }

  function endRound() {
    screen = 'over';
    if (round.state.score > best) {
      best = round.state.score;
      saveBest(best);
    }
    paint();
    if (round.state.status === 'won') playWin();
    announce(round.state.status === 'won'
      ? `Bloomed! ${round.state.current.toUpperCase()}. Score ${round.state.score}. Best ${best}.`
      : `Round over. ${round.state.loseReason}. Score ${round.state.score}. Best ${best}.`);
  }

  function submitGuess() {
    const guess = guessInput.value;
    if (guess.trim().length === 0) return;
    const livesBefore = round.state.lives;
    round.submit(guess);
    guessInput.value = '';
    if (round.state.lives < livesBefore) playBad();
    else playGood();
    announce(round.state.feedback);
    if (round.state.status !== 'playing') endRound();
    else paint();
    guessInput.focus();
  }

  function useHint() {
    if (screen !== 'play') return;
    playClick();
    round.hint();
    if (round.state.hintWord) guessInput.value = round.state.hintWord;
    announce(round.state.feedback);
    paint();
    guessInput.focus();
  }

  function useUndo() {
    if (screen !== 'play') return;
    playClick();
    round.undo();
    announce(round.state.feedback);
    paint();
    guessInput.focus();
  }

  if (shot) {
    const scene = stageShot(shot, random);
    round = scene.round;
    best = scene.best;
    screen = scene.screen;
    let painted = 0;
    (function paintShot() {
      render(round.state, best);
      if (screen === 'title') showTitle(best);
      else if (screen === 'over') showOver(round.state, best);
      else hideOverlay();
      painted += 1;
      if (painted < 2) requestAnimationFrame(paintShot);
      else window.__shotReady = true;
    })();
    return;
  }

  // ---- live game ----
  paint();
  announce('Wordgrow. Press Enter or click Start Growing.');

  document.getElementById('guess-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (screen === 'play') submitGuess();
  });
  document.getElementById('hint-btn').addEventListener('click', useHint);
  document.getElementById('undo-btn').addEventListener('click', useUndo);
  document.getElementById('howto-btn').addEventListener('click', () => {
    playClick();
    if (screen === 'play') {
      screen = 'title';
      showTitle(best);
    }
  });
  document.getElementById('overlay').addEventListener('click', (event) => {
    if (event.target.closest('button') === null) return;
    playClick();
    startRound();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && screen === 'play') {
      screen = 'title';
      showTitle(best);
      return;
    }
    if (screen !== 'play') {
      if (event.key === 'Enter') startRound();
      return;
    }
    const typing = document.activeElement === guessInput;
    if (!typing && (event.key === 'h' || event.key === 'H')) useHint();
    else if (!typing && (event.key === 'u' || event.key === 'U')) useUndo();
  });

  // The clock: ticks only while a round is playing and the tab is visible.
  let last = performance.now();
  let paused = false;
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden;
    last = performance.now();
  });
  (function frame(now) {
    requestAnimationFrame(frame);
    const delta = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (screen === 'play' && !paused && round.state.status === 'playing') {
      round.tick(delta);
      if (round.state.status !== 'playing') endRound();
      else render(round.state, best);
    }
  })(last);
}

main().catch((error) => {
  console.error(error);
  document.getElementById('feedback').textContent = 'The word list could not be loaded. Reload the page to try again.';
});
