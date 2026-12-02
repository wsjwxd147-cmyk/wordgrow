// The screenshot scenes behind ?shot=start|play|end. Each one plays the real round
// forward from the same seed word, through the real submit(), so every frame is
// what a short game really looks like — never a mock-up. The clock is frozen at
// a fixed reading per scene, so the same seed always gives the same frame.
import { createRound } from './round.js';

/** SUN's friendly road: four everyday words, each one letter from the last. */
const PLAY_MOVES = ['sung', 'sang', 'song', 'songs'];
/** SUN's road all the way to bloom, through the STATUE family. */
const END_MOVES = ['san', 'say', 'stay', 'star', 'stars', 'stats', 'state', 'statue', 'statute', 'statutes'];
const PLAY_TIME_LEFT = 84;
const END_TIME_LEFT = 47;

/**
 * Set `round` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, random) {
  const round = createRound('sun', random);
  if (name === 'play') {
    for (const move of PLAY_MOVES) round.submit(move);
    round.state.timeLeft = PLAY_TIME_LEFT;
    return { screen: 'play', round, best: round.state.score };
  }
  if (name === 'end') {
    for (const move of END_MOVES.slice(0, -1)) round.submit(move);
    round.state.timeLeft = END_TIME_LEFT;
    round.submit(END_MOVES[END_MOVES.length - 1]);
    return { screen: 'over', round, best: round.state.score };
  }
  return { screen: 'title', round, best: 0 };
}
