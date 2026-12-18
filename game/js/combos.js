// Named combos: cards combine in more than one way, and the game says so out loud.
const PAIR_NAMES = { ember: 'TWIN FLAMES', tide: 'DOUBLE CURRENT', thorn: 'BRIAR PAIR', bell: 'TWIN TOLLS' };
const TRIO_NAMES = { ember: 'FIRESTORM', tide: 'TSUNAMI', thorn: 'THE WHOLE HEDGE', bell: 'FULL PEAL' };

export function laneCombos(cards) {
  const found = [];
  if (cards.length < 2) return found;
  const suits = cards.map((c) => c.suit);
  const counts = {};
  for (const s of suits) counts[s] = (counts[s] || 0) + 1;
  for (const [suit, n] of Object.entries(counts)) {
    if (n >= 3) found.push({ name: TRIO_NAMES[suit], bonus: 5 });
    else if (n === 2) found.push({ name: PAIR_NAMES[suit], bonus: 2 });
  }
  if (cards.length === 3 && new Set(suits).size === 3) {
    found.push({ name: 'RAINBOW OF LANTERNS', bonus: 4 });
  }
  if (cards.length === 3) {
    const costs = cards.map((c) => c.cost).sort((a, b) => a - b);
    if (costs[1] === costs[0] + 1 && costs[2] === costs[1] + 1) {
      found.push({ name: 'RISING STAIR', bonus: 3 });
    }
    if (costs[0] === costs[2]) found.push({ name: 'THREE OF A KIND', bonus: 3 });
    const kws = cards.filter((c) => c.kw).length;
    if (kws === 3) found.push({ name: 'TRIPLE TRICK', bonus: 2 });
  }
  return found;
}
export function comboBonus(cards, relicBoost = 0) {
  const list = laneCombos(cards);
  return { list, total: list.reduce((s, c) => s + c.bonus, 0) + (list.length ? relicBoost : 0) };
}
