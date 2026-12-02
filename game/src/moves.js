// One turn's rule check: did the guess change exactly one letter of the current
// word — grow it by adding one, or morph it by swapping one? Every wrong guess
// gets a plain-English reason, so the player learns the rule instead of guessing.
import { isWord } from './wordlist.js';

/** True when `longer` is `shorter` with exactly one letter added, anywhere. */
export function isGrowOf(shorter, longer) {
  if (longer.length !== shorter.length + 1) return false;
  let i = 0;
  let j = 0;
  let skipped = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) {
      i += 1;
      j += 1;
    } else if (!skipped) {
      skipped = true;
      j += 1;
    } else {
      return false;
    }
  }
  return true;
}

/** How many letters differ between two words of the same length. */
export function letterDiff(a, b) {
  let count = 0;
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) count += 1;
  return count;
}

/**
 * Judge one guess against the current word. Returns { ok, kind, reason } where
 * kind is 'grow' | 'morph' when ok, and reason is a sentence when not.
 */
export function classifyMove(current, rawGuess) {
  const guess = rawGuess.trim().toLowerCase();
  if (guess.length === 0) return { ok: false, kind: null, reason: 'Type a word first, then press GROW IT.' };
  if (!/^[a-z]+$/.test(guess)) return { ok: false, kind: null, reason: `"${rawGuess.trim().toUpperCase()}" has a character that is not a letter.` };
  if (guess === current) return { ok: false, kind: null, reason: `That is the same word — add a letter to grow it, or swap one letter to morph it.` };
  if (!isWord(guess)) return { ok: false, kind: null, reason: `"${guess.toUpperCase()}" is not in the word list — try a word you would find in a dictionary.` };
  if (guess.length === current.length + 1) {
    if (isGrowOf(current, guess)) return { ok: true, kind: 'grow', reason: null };
    return { ok: false, kind: null, reason: `"${guess.toUpperCase()}" is one letter longer, but it is not ${current.toUpperCase()} with one letter added — check every letter is still there, in order.` };
  }
  if (guess.length === current.length) {
    const diff = letterDiff(current, guess);
    if (diff === 1) return { ok: true, kind: 'morph', reason: null };
    return { ok: false, kind: null, reason: `"${guess.toUpperCase()}" changes ${diff} letters of ${current.toUpperCase()} — change exactly one.` };
  }
  if (guess.length < current.length) {
    return { ok: false, kind: null, reason: `"${guess.toUpperCase()}" is shorter than ${current.toUpperCase()} — words never shrink here. Add a letter, or swap one.` };
  }
  return { ok: false, kind: null, reason: `"${guess.toUpperCase()}" adds ${guess.length - current.length} letters at once — add exactly one.` };
}

/** The celebration line for a good move, with its points. */
export function praiseMove(current, guess, kind, points) {
  if (kind === 'grow') return `${guess.toUpperCase()} — grew by one letter! +${points}`;
  return `${guess.toUpperCase()} — morphed one letter. +${points}`;
}
