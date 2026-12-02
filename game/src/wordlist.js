// The word list and the moves between words. words.txt sits beside the game,
// whitespace-separated words in frequency order (most common first), so a
// word's index in the list is its rank: hints prefer common words. The list
// is a data file, not code: it is fetched from the same static server as the
// game, never from the network.
import { SEED_LENGTH, TARGET_LENGTH } from './config.js';

/** A small embedded list, used only if words.txt cannot be fetched. */
const FALLBACK_WORDS = ["the", "and", "for", "that", "this", "with", "you", "not", "are", "from", "your", "all", "have", "new", "more", "was", "will", "home", "can", "about", "page", "has", "search", "free", "but", "our", "one", "other", "time", "they", "site", "may", "what", "which", "their", "news", "out", "use", "any", "there", "see", "only", "his", "when", "contact", "here", "business", "who", "web", "also", "now", "help", "get", "view", "online", "first", "been", "would", "how", "were", "services", "some", "these", "click", "its", "like", "service", "than", "find", "price", "date", "back", "top", "people", "had", "list", "name", "just", "over", "state", "year", "day", "into", "email", "two", "health", "world", "next", "used", "work", "last", "most", "products", "music", "buy", "data", "make", "them", "should", "product", "system", "post", "her", "city", "add", "policy", "number", "such", "please", "support", "message", "after", "best", "software", "then", "jan", "good", "video", "well", "where", "info", "rights", "public", "books", "high", "school", "through", "each", "links", "she", "review", "years", "order", "very", "privacy", "book", "items", "company", "read", "group", "sex", "need", "many", "user", "said", "does", "set", "under", "general", "research", "january", "mail", "full", "map", "reviews", "program", "life", "know", "games", "way", "days", "part", "could", "great", "united", "hotel", "real", "item", "center", "ebay", "must", "store", "travel", "comments", "made", "report", "off", "member", "details", "line", "terms", "before", "hotels", "did", "send", "right", "type", "because", "local", "those", "using", "results", "office", "national", "car", "design", "take", "posted", "internet", "address", "within", "states", "area", "want", "phone", "dvd", "shipping", "reserved", "subject", "between", "forum", "family", "long", "based", "code", "show", "even", "black", "check", "special", "prices", "website", "index", "being", "women", "much", "sign", "file", "link", "open", "today", "south", "case", "project", "same", "pages", "version", "section", "own", "found", "sports", "house", "related", "security", "both", "county", "american", "photo", "game", "members", "power", "while", "care", "network", "down", "computer", "systems", "three", "total", "place", "end", "download", "him", "without", "per", "access", "think", "north", "current", "posts", "big", "media", "law", "control", "water", "history", "pictures", "size", "art", "personal", "since", "guide", "shop", "board", "location", "change", "white", "text", "small", "rating", "rate", "children", "during", "usa", "return", "students", "shopping", "account", "times", "sites", "cat", "man", "say", "stay", "star", "stars", "stats", "statue", "statute", "statutes", "sun", "sung", "sang", "song", "songs", "dog", "log", "low", "non", "act", "oct", "bay", "sea", "got", "pen", "men", "cup", "cut", "hat", "box", "boy", "key", "hey", "pet", "put", "pie", "pre", "egg", "eng", "aid", "bid", "bad", "ice", "nice", "nine", "live", "five", "film", "firm", "form", "ford", "food", "gold", "hold", "held", "head", "heat", "seat", "seats"];

/** The loaded list, in frequency order. */
let words = [];
/** word -> its rank (0 = most common). */
let rankOf = new Map();
/** word -> the words one grow away from it (one letter added). */
let grownFrom = new Map();
/** word -> the words one morph away from it (one letter swapped). */
let morphedFrom = new Map();
let loadedFromFile = false;

function buildMoves() {
  const byLength = new Map();
  for (const word of words) {
    if (!byLength.has(word.length)) byLength.set(word.length, []);
    byLength.get(word.length).push(word);
  }
  grownFrom = new Map();
  morphedFrom = new Map();
  for (const word of words) {
    grownFrom.set(word, []);
    morphedFrom.set(word, []);
  }
  // A grow is a word minus one letter: every deletion of a longer word points back.
  for (const [length, group] of byLength) {
    if (length <= SEED_LENGTH) continue;
    for (const longer of group) {
      for (let i = 0; i < longer.length; i += 1) {
        const shorter = longer.slice(0, i) + longer.slice(i + 1);
        if (grownFrom.has(shorter)) grownFrom.get(shorter).push(longer);
      }
    }
  }
  // A morph is a word with one letter blanked: words sharing a blank are neighbours.
  for (const [length, group] of byLength) {
    const buckets = new Map();
    for (const word of group) {
      for (let i = 0; i < length; i += 1) {
        const key = `${i}:${word.slice(0, i)}_${word.slice(i + 1)}`;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(word);
      }
    }
    for (const bucket of buckets.values()) {
      for (let i = 0; i < bucket.length; i += 1) {
        for (let j = i + 1; j < bucket.length; j += 1) {
          morphedFrom.get(bucket[i]).push(bucket[j]);
          morphedFrom.get(bucket[j]).push(bucket[i]);
        }
      }
    }
  }
}

/** Load words.txt; fall back to the embedded list when the fetch fails. */
export async function loadWordList() {
  try {
    const response = await fetch('./words.txt');
    if (!response.ok) throw new Error(`words.txt: ${response.status}`);
    const text = await response.text();
    const list = text.split(/\s+/).map((w) => w.trim().toLowerCase()).filter((w) => /^[a-z]{3,10}$/.test(w));
    if (list.length < 1000) throw new Error('words.txt too short');
    words = list;
    loadedFromFile = true;
  } catch {
    words = FALLBACK_WORDS;
    loadedFromFile = false;
  }
  rankOf = new Map(words.map((word, index) => [word, index]));
  buildMoves();
  return { count: words.length, fromFile: loadedFromFile };
}

export function wordCount() {
  return words.length;
}

export function isWord(word) {
  return rankOf.has(word);
}

export function rank(word) {
  return rankOf.get(word) ?? Number.MAX_SAFE_INTEGER;
}

/** Every word one grow away from `word`, commonest first. */
export function growsOf(word) {
  return [...(grownFrom.get(word) ?? [])].sort((a, b) => rank(a) - rank(b));
}

/** Every word one morph away from `word`, commonest first. */
export function morphsOf(word) {
  return [...(morphedFrom.get(word) ?? [])].sort((a, b) => rank(a) - rank(b));
}

/** True when the word has any legal next move at all. */
export function hasAnyMove(word) {
  return (grownFrom.get(word)?.length ?? 0) > 0 || (morphedFrom.get(word)?.length ?? 0) > 0;
}

/**
 * A road from `word` to any word of `targetLength` letters, as a list of words
 * after `word` (empty when already there, null when no road exists). The search
 * walks commonest first, and ties are broken by `random`, so hints vary between
 * rounds instead of always marching down the same road.
 */
export function findRoadTo(word, targetLength, random) {
  if (word.length === targetLength) return [];
  const cameFrom = new Map([[word, null]]);
  const queue = [word];
  let found = null;
  while (queue.length > 0) {
    const current = queue.shift();
    if (current.length === targetLength) {
      found = current;
      break;
    }
    const next = [...(grownFrom.get(current) ?? []), ...(morphedFrom.get(current) ?? [])];
    next.sort((a, b) => rank(a) - rank(b));
    // Shuffle the commonest few so the road is not always the same funnel.
    const head = next.slice(0, 6);
    for (let i = head.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [head[i], head[j]] = [head[j], head[i]];
    }
    const ordered = [...head, ...next.slice(6)];
    for (const candidate of ordered) {
      if (!cameFrom.has(candidate)) {
        cameFrom.set(candidate, current);
        queue.push(candidate);
      }
    }
  }
  if (found === null) return null;
  const road = [];
  let step = found;
  while (step !== null && step !== word) {
    road.push(step);
    step = cameFrom.get(step);
  }
  return road.reverse();
}

/** The shortest road length from `word` to the target, for the seed picker. */
export function roadLengthTo(word, targetLength) {
  const road = findRoadTo(word, targetLength, Math.random);
  return road === null ? Infinity : road.length;
}

export { TARGET_LENGTH };
