// The telegraphed rival: Mother Vane commits her plays face-down BEFORE you
// move, suit and cost showing. You read her intent, then counter it.
import { laneScore } from './combat.js';
import { counters } from './cards-data.js';

export function planRivalTurn(state, rand) {
  const smart = state.difficulty.smart;
  const oilBudget = state.rivalOil;
  const hand = state.rival.hand.slice();
  const plan = []; // {card, lane}
  let oil = oilBudget;
  const laneCards = [[], [], []];
  // Greedy value: power per oil, countering the suits you favoured last round,
  // spreading across lanes unless a lane is winnable big.
  const favoured = state.playerFavouredSuit;
  while (true) {
    let best = null;
    for (const card of hand) {
      if (card.cost > oil || plan.some((p) => p.card === card)) continue;
      for (let lane = 0; lane < 3; lane++) {
        if (laneCards[lane].length >= 3) continue;
        let value = card.power * 2 - card.cost;
        if (favoured && counters(card.suit, favoured)) value += 3 * smart;
        if (laneCards[lane].some((c) => c.suit === card.suit)) value += 2.2; // combo hunt
        if (laneCards[lane].length === 0) value += 1.4; // contest every lane
        value += rand() * 3.2 * (1.15 - smart); // Calm fumbles, Tempest does not
        if (!best || value > best.value) best = { card, lane, value };
      }
    }
    if (!best) break;
    plan.push({ card: best.card, lane: best.lane });
    laneCards[best.lane].push(best.card);
    oil -= best.card.cost;
    if (plan.length >= 4) break;
  }
  return plan;
}
export function intentSummary(plan) {
  return plan.map((p) => ({ lane: p.lane, suit: p.card.suit, cost: p.card.cost,
    band: p.card.power <= 3 ? 'weak' : p.card.power <= 5 ? 'strong' : 'HUGE' }));
}
export function predictedLaneTotals(state) {
  return [0, 1, 2].map((lane) => {
    const mine = state.lanes[lane].mine;
    const theirs = state.intent.filter((p) => p.lane === lane).map((p) => p.card);
    return {
      mine: laneScore(mine, theirs, state.optsMine()).total,
      theirs: laneScore(theirs, mine, state.optsTheirs()).total,
    };
  });
}
