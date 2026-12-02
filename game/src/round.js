// One round of Wordgrow: a seed word, a clock, three seeds (lives) and a ladder of
// words. A round is won by reaching any word of TARGET_LENGTH letters, and lost
// by running out of time or seeds. Every state change is a plain object the
// renderer can paint; no DOM lives here.
import {
  GROW_POINTS_PER_LETTER, HINT_COST, LIVES, MORPH_POINTS, ROUND_SECONDS,
  TARGET_LENGTH, WIN_BONUS_PER_SECOND,
} from './config.js';
import { classifyMove, praiseMove } from './moves.js';
import { findRoadTo, hasAnyMove } from './wordlist.js';

export function createRound(seedWord, random) {
  const state = {
    seed: seedWord,
    current: seedWord,
    chain: [{ word: seedWord, kind: 'seed', points: 0 }],
    score: 0,
    lives: LIVES,
    hintsUsed: 0,
    timeLeft: ROUND_SECONDS,
    status: 'playing', // 'playing' | 'won' | 'lost'
    loseReason: null,
    winBonus: 0,
    feedback: `Grow ${seedWord.toUpperCase()}! Add one letter, or swap one.`,
    feedbackTone: 'info',
    deadEnd: '',
    lastKind: null,
  };

  function pointsFor(kind, word) {
    return kind === 'grow' ? word.length * GROW_POINTS_PER_LETTER : MORPH_POINTS;
  }

  function checkDeadEnd() {
    if (state.status !== 'playing') {
      state.deadEnd = '';
      return;
    }
    state.deadEnd = hasAnyMove(state.current)
      ? ''
      : `No word grows from ${state.current.toUpperCase()} — UNDO a step to find another road.`;
  }

  function submit(rawGuess) {
    if (state.status !== 'playing') return state;
    const verdict = classifyMove(state.current, rawGuess);
    if (!verdict.ok) {
      state.lives -= 1;
      state.feedback = verdict.reason;
      state.feedbackTone = 'bad';
      if (state.lives <= 0) {
        state.status = 'lost';
        state.loseReason = 'out of seeds';
      }
      return state;
    }
    const guess = rawGuess.trim().toLowerCase();
    const points = pointsFor(verdict.kind, guess);
    state.score += points;
    state.current = guess;
    state.chain.push({ word: guess, kind: verdict.kind, points });
    state.lastKind = verdict.kind;
    state.feedback = praiseMove(state.chain[state.chain.length - 2].word, guess, verdict.kind, points);
    state.feedbackTone = 'good';
    if (guess.length === TARGET_LENGTH) {
      state.winBonus = Math.ceil(state.timeLeft) * WIN_BONUS_PER_SECOND;
      state.score += state.winBonus;
      state.status = 'won';
    }
    checkDeadEnd();
    return state;
  }

  function hint() {
    if (state.status !== 'playing') return state;
    const road = findRoadTo(state.current, TARGET_LENGTH, random);
    if (road === null || road.length === 0) {
      state.feedback = `No road to ${TARGET_LENGTH} letters from here — UNDO a step instead.`;
      state.feedbackTone = 'info';
      return state;
    }
    state.score = Math.max(0, state.score - HINT_COST);
    state.hintsUsed += 1;
    state.feedback = `Hint: try ${road[0].toUpperCase()} — type it and press GROW IT. (−${HINT_COST} pts)`;
    state.feedbackTone = 'info';
    state.hintWord = road[0];
    return state;
  }

  function undo() {
    if (state.status !== 'playing' || state.chain.length <= 1) {
      state.feedback = state.chain.length <= 1
        ? 'Nothing to undo yet — this is the seed word.'
        : 'The round is over — start a new one.';
      state.feedbackTone = 'info';
      return state;
    }
    const removed = state.chain.pop();
    state.score = Math.max(0, state.score - removed.points);
    state.current = state.chain[state.chain.length - 1].word;
    state.feedback = `Stepped back to ${state.current.toUpperCase()}. Free — no seed lost.`;
    state.feedbackTone = 'info';
    checkDeadEnd();
    return state;
  }

  function tick(seconds) {
    if (state.status !== 'playing') return state;
    state.timeLeft = Math.max(0, state.timeLeft - seconds);
    if (state.timeLeft <= 0) {
      state.status = 'lost';
      state.loseReason = 'time ran out';
      state.feedback = `Time! The word stopped at ${state.current.toUpperCase()}.`;
      state.feedbackTone = 'bad';
    }
    return state;
  }

  return { state, submit, hint, undo, tick };
}
