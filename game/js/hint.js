// The hint lantern: brute-force every legal play (and pair) against her
// telegraphed intent, and name the strongest line in plain words.
import { resolveLane } from './combat.js';
import { cardCost } from './state.js';
import { LANES } from './campaign.js';

function evaluate(m, plays) {
  const lanes = [0, 1, 2].map((i) => ({
    mine: [...m.lanes[i].mine, ...plays.filter((p) => p.lane === i).map((p) => p.card)],
    theirs: m.intent.filter((p) => p.lane === i).map((p) => p.card),
  }));
  let score = 0;
  for (const l of lanes) {
    const r = resolveLane(l.mine, l.theirs, { mine: m.optsMine(), theirs: m.optsTheirs() });
    score += r.damageToFoe * 3 - r.damageToMe * 3 + Math.sign(r.diff) * 2;
    score += r.my.combos.reduce((s, c) => s + c.bonus, 0);
  }
  return score;
}
export function bestHint(m) {
  const options = [];
  for (const card of m.player.hand) {
    if (cardCost(m, card) > m.oil) continue;
    for (let lane = 0; lane < 3; lane++) {
      if (m.lanes[lane].mine.length >= 3) continue;
      options.push({ plays: [{ card, lane }], score: evaluate(m, [{ card, lane }]) });
    }
  }
  const singles = options.length;
  for (let i = 0; i < singles; i++) {
    for (let j = i + 1; j < singles; j++) {
      const a = options[i].plays[0], b = options[j].plays[0];
      if (a.card === b.card) continue;
      if (cardCost(m, a.card) + cardCost(m, b.card) > m.oil + 1) continue;
      const laneCount = [0, 1, 2].map((l) => m.lanes[l].mine.length +
        [a, b].filter((p) => p.lane === l).length);
      if (laneCount.some((n) => n > 3)) continue;
      options.push({ plays: [a, b], score: evaluate(m, [a, b]) });
    }
  }
  if (!options.length) return 'No legal play — end the turn and save your light.';
  options.sort((x, y) => y.score - x.score);
  const best = options[0];
  const words = best.plays.map((p) => `${p.card.icon} ${p.card.name} → ${LANES[p.lane].name}`).join(', then ');
  return `🏮 The lantern whispers: ${words}.`;
}
