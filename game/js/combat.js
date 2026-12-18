// Lane combat: base power + counter wheel + keywords + named combos.
import { counters } from './cards-data.js';
import { comboBonus } from './combos.js';

export function cardPower(card, allies, opponents, opts = {}) {
  let power = card.power;
  const counterValue = opts.counterValue ?? 2;
  if (opponents.some((o) => counters(card.suit, o.suit))) power += counterValue;
  if (card.kw === 'echo' && allies.length > 1) power += opts.echoValue ?? 2;
  const ralliers = allies.filter((a) => a !== card && a.kw === 'rally').length;
  power += ralliers * (opts.rallyValue ?? 1);
  return power;
}
export function laneScore(cards, opponents, opts = {}) {
  if (!cards.length) return { total: 0, combos: [], perCard: [] };
  const perCard = cards.map((c) => cardPower(c, cards, opponents, opts));
  const combos = comboBonus(cards, opts.comboBoost ?? 0);
  return {
    total: perCard.reduce((a, b) => a + b, 0) + combos.total,
    combos: combos.list,
    perCard,
  };
}
export function guardValue(cards, opts = {}) {
  const per = opts.guardValue ?? 2;
  return cards.filter((c) => c.kw === 'guard').length * per;
}
// Resolve one lane. Returns damage each side takes (capped), with Guard/Pierce.
export function resolveLane(mine, theirs, opts = {}) {
  const my = laneScore(mine, theirs, opts.mine);
  const foe = laneScore(theirs, mine, opts.theirs);
  const diff = my.total - foe.total;
  let damageToFoe = 0, damageToMe = 0;
  if (diff > 0) {
    const pierce = mine.some((c) => c.kw === 'pierce');
    damageToFoe = Math.max(0, Math.min(diff, 7) - (pierce ? 0 : guardValue(theirs, opts.theirs)));
  } else if (diff < 0) {
    const pierce = theirs.some((c) => c.kw === 'pierce');
    damageToMe = Math.max(0, Math.min(-diff, 7) - (pierce ? 0 : guardValue(mine, opts.mine)));
  }
  return { my, foe, diff, damageToFoe, damageToMe };
}
