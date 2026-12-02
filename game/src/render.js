// Painting the round onto the page. One function per screen region; render(state)
// repaints everything from the round's plain state, so a screenshot and a live
// game always show the same thing.
import { LIVES, SEED_LENGTH, TARGET_LENGTH } from './config.js';

const $ = (id) => document.getElementById(id);

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function renderBloom(length) {
  const bloom = $('bloom');
  bloom.innerHTML = '';
  for (let i = 0; i < TARGET_LENGTH - SEED_LENGTH; i += 1) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    const grown = length - SEED_LENGTH;
    if (i < grown) petal.classList.add('on');
    else if (i === grown) petal.classList.add('next');
    petal.title = `Letter ${SEED_LENGTH + i + 1} of ${TARGET_LENGTH}`;
    bloom.appendChild(petal);
  }
}

function renderTiles(word, lastKind) {
  const tiles = $('tiles');
  tiles.innerHTML = '';
  [...word].forEach((letter) => {
    const tile = document.createElement('span');
    tile.className = 'tile' + (lastKind === 'grow' ? ' new' : '');
    tile.textContent = letter.toUpperCase();
    tiles.appendChild(tile);
  });
}

function renderLadder(chain) {
  const ladder = $('ladder');
  ladder.innerHTML = '';
  chain.forEach((step, index) => {
    const item = document.createElement('li');
    if (index === 0) item.classList.add('seed-word');
    if (index === chain.length - 1 && index > 0) item.classList.add('latest');
    const word = document.createElement('span');
    word.textContent = step.word.toUpperCase();
    const points = document.createElement('span');
    points.className = 'pts';
    points.textContent = index === 0 ? 'SEED' : step.kind === 'grow' ? `+${step.points} 🌱` : `+${step.points} 🔀`;
    item.append(word, points);
    ladder.appendChild(item);
  });
}

/** The title screen: the game, its twist, its rules and its controls. */
export function showTitle(best) {
  $('overlay').classList.remove('hidden');
  $('overlay-card').innerHTML = `
    <h1>🌱 WORDGROW</h1>
    <p><b>Grow the word, one letter at a time.</b></p>
    <ul class="rules-short">
      <li><b>🌱 GROW:</b> add one letter anywhere — SUN → SUNG, SONG → SONGS.</li>
      <li><b>🔀 MORPH:</b> swap one letter — SUNG → SANG, SONG → LONG.</li>
      <li>Reach any <b>8-letter word</b> in 2 minutes and your flower blooms. 🌸</li>
      <li>Wrong guess costs 1 of 3 seeds — and the game tells you exactly why.</li>
      <li>Stuck? <b>UNDO</b> steps back free. <b>HINT</b> shows a good next word (−15).</li>
      <li><b>Controls:</b> type + Enter to grow · H hint · U undo · Esc rules.</li>
    </ul>
    <p>Best score: <b>${best}</b> · ${'🌱'.repeat(3)} seeds · 2:00 on the clock</p>
    <button id="start-btn" type="button">START GROWING ➜</button>`;
}

/** The round-over screen: won (bloomed) or lost (out of time or seeds). */
export function showOver(state, best) {
  $('overlay').classList.remove('hidden');
  const won = state.status === 'won';
  $('overlay-card').innerHTML = won ? `
    <h1>🌸 IT BLOOMED!</h1>
    <p>Your word grew all the way from <b>${state.seed.toUpperCase()}</b> to…</p>
    <div class="big-word">${state.current.toUpperCase()}</div>
    <p class="score-line">Score ${state.score} &nbsp;·&nbsp; time bonus +${state.winBonus} &nbsp;·&nbsp; ${state.chain.length - 1} moves · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}</p>
    <p>Best score: <b>${best}</b></p>
    <button id="again-btn" type="button">GROW ANOTHER ↻</button>` : `
    <h1>🥀 OUT OF ${state.loseReason === 'time ran out' ? 'TIME' : 'SEEDS'}</h1>
    <p>Your word stopped at <b>${state.current.toUpperCase()}</b> (${state.current.length} of ${TARGET_LENGTH} letters).</p>
    <p class="score-line">Score ${state.score} &nbsp;·&nbsp; Best ${best}</p>
    <p>Tip: grow early — each grow is worth +10 per letter — and UNDO a step the moment a road feels dead.</p>
    <button id="again-btn" type="button">TRY AGAIN ↻</button>`;
}

export function hideOverlay() {
  $('overlay').classList.add('hidden');
}

/** Repaint the whole board from the round state. */
export function render(state, best) {
  $('score').textContent = String(state.score);
  const timeEl = $('time');
  timeEl.textContent = formatTime(state.timeLeft);
  timeEl.classList.toggle('low', state.timeLeft <= 30 && state.status === 'playing');
  $('lives').textContent = '🌱'.repeat(Math.max(0, state.lives)) + '·'.repeat(Math.max(0, LIVES - state.lives));
  $('best').textContent = String(best);
  renderBloom(state.current.length);
  renderTiles(state.current, state.lastKind);
  renderLadder(state.chain);
  const feedback = $('feedback');
  feedback.textContent = state.feedback;
  feedback.className = state.feedbackTone;
  $('deadend').textContent = state.deadEnd;
  $('hint-btn').disabled = state.status !== 'playing';
  $('undo-btn').disabled = state.status !== 'playing' || state.chain.length <= 1;
  $('grow-btn').disabled = state.status !== 'playing';
  $('guess').disabled = state.status !== 'playing';
}
