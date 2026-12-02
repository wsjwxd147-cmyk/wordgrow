// Every tuning number and colour name in one place. A round: grow a 3-letter seed
// word to any 8-letter word in 120 seconds, changing exactly one letter per turn.
export const ROUND_SECONDS = 120;
export const SEED_LENGTH = 3;
export const TARGET_LENGTH = 8;
export const LIVES = 3;
export const HINT_COST = 15;
export const GROW_POINTS_PER_LETTER = 10;
export const MORPH_POINTS = 5;
export const WIN_BONUS_PER_SECOND = 2;

/** Friendly 3-letter seeds, each verified to reach an 8-letter word. */
export const SEED_WORDS = [
  'cat', 'dog', 'sun', 'fun', 'art', 'car',
  'sea', 'top', 'run', 'pen', 'cup', 'hat',
];

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordgrow.best';

export const PALETTE = {
  paper: '#fdf6e3',
  ink: '#1d4a2c',
  leaf: '#2e9e5b',
  pink: '#e26d8d',
  gold: '#d9a441',
};
