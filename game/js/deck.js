// Deck building: a balanced 24-card lantern deck, rival decks lean by night.
import { CARDS } from './cards-data.js';
import { shuffle } from './rng.js';

let uid = 0;
export function instance(card) { return { ...card, uid: ++uid }; }

export function buildPlayerDeck(rand, drafted = []) {
  const bySuit = { ember: [], tide: [], thorn: [], bell: [] };
  for (const c of CARDS) bySuit[c.suit].push(c);
  const deck = [];
  for (const suit of Object.keys(bySuit)) {
    const sorted = shuffle(bySuit[suit], rand).sort((a, b) => a.cost - b.cost);
    deck.push(...sorted.slice(0, 6)); // 6 per suit = 24, curve intact
  }
  for (const id of drafted) {
    const card = CARDS.find((c) => c.id === id);
    if (card) deck.push(card);
  }
  return shuffle(deck.map(instance), rand);
}

export function buildRivalDeck(rand, night) {
  // Later nights: heavier curve, favoured suit of that Keeper.
  const favoured = ['tide', 'thorn', 'bell', 'ember', 'tide'][Math.min(night - 1, 4)];
  const pool = CARDS.filter((c) => c.cost <= 2 + Math.ceil(night / 2) || c.suit === favoured);
  const weighted = [];
  for (const c of pool) { weighted.push(c); if (c.suit === favoured) weighted.push(c, c); }
  const deck = [];
  const used = new Map();
  while (deck.length < 24) {
    const c = weighted[Math.floor(rand() * weighted.length)];
    const n = used.get(c.id) || 0;
    if (n >= 2) continue;
    used.set(c.id, n + 1);
    deck.push(instance(c));
  }
  return shuffle(deck, rand);
}
export function drawCards(state, who, n) {
  const drawn = [];
  for (let i = 0; i < n; i++) {
    if (!state[who].deck.length) break;
    const card = state[who].deck.pop();
    state[who].hand.push(card);
    drawn.push(card);
  }
  return drawn;
}
