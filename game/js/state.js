// Match engine: rounds of telegraphed intent -> your counter-play -> flood combat.
import { mulberry32, dailySeed } from './rng.js';
import { buildPlayerDeck, buildRivalDeck, drawCards } from './deck.js';
import { planRivalTurn } from './rival-ai.js';
import { resolveLane } from './combat.js';
import { hasRelic } from './relics.js';
import { NIGHTS, DIFFICULTIES } from './campaign.js';
import { counters } from './cards-data.js';

export const store = {
  screen: 'title', mode: 'campaign', difficultyKey: 'standard',
  night: 1, relics: [], drafted: [], score: 0, wins: 0, match: null,
  log: [], lastResult: null, draftChoices: null, endlessWave: 0,
};
export function log(msg, cls = '') {
  store.log.unshift({ msg, cls });
  store.log = store.log.slice(0, 40);
}

export function newMatch(mode, night, seed = dailySeed() + night * 7919) {
  const rand = mulberry32(seed);
  const difficulty = DIFFICULTIES[store.difficultyKey];
  const keeper = NIGHTS[Math.min(night - 1, 4)];
  const endlessBonus = mode === 'endless' ? (store.endlessWave - 1) * 4 : 0;
  const m = {
    rand, mode, night, keeper, difficulty, round: 0, phase: 'play',
    player: { life: 30, maxLife: 30, deck: buildPlayerDeck(rand, store.drafted), hand: [], discard: [] },
    rival: { life: keeper.life + difficulty.rivalLife + endlessBonus,
             maxLife: keeper.life + difficulty.rivalLife + endlessBonus,
             deck: buildRivalDeck(rand, night), hand: [], discard: [] },
    lanes: [{ mine: [], theirs: [] }, { mine: [], theirs: [] }, { mine: [], theirs: [] }],
    intent: [], oil: 0, rivalOil: 0, playedThisRound: 0, undoStack: [],
    selectedUid: null, playerFavouredSuit: null, secondWindUsed: false,
    stats: { damage: 0, taken: 0, combos: 0, counters: 0, lanesWon: 0, cards: 0, bestCombo: '' },
    optsMine() {
      return {
        counterValue: hasRelic(store, 'counterweight') ? 3 : 2,
        comboBoost: hasRelic(store, 'combo-bell') ? 1 : 0,
        guardValue: hasRelic(store, 'iron-shutter') ? 3 : 2,
        echoValue: hasRelic(store, 'echo-chamber') ? 3 : 2,
        rallyValue: hasRelic(store, 'rally-banner') ? 2 : 1,
      };
    },
    optsTheirs() { return {}; },
  };
  if (hasRelic(store, 'deep-well')) { m.player.maxLife += 6; m.player.life += 6; }
  if (mode === 'endless' && store.endlessLife) m.player.life = store.endlessLife;
  drawCards(m, 'player', 5);
  drawCards(m, 'rival', 5);
  store.match = m;
  store.log = [];
  log(`Night ${night}: ${keeper.keeper}. ${keeper.say}`);
  log('Her intent is face-down in the lanes — suit and cost showing. Counter it.');
  startRound(m);
  return m;
}

export function startRound(m) {
  m.round += 1;
  m.phase = 'play';
  m.lanes = [{ mine: [], theirs: [] }, { mine: [], theirs: [] }, { mine: [], theirs: [] }];
  m.playedThisRound = 0;
  m.undoStack = [];
  m.selectedUid = null;
  const base = Math.min(3 + m.round - 1, 7);
  m.oil = base + (hasRelic(store, 'oil-lamp') ? 1 : 0);
  m.rivalOil = Math.max(2, base + m.difficulty.rivalOil);
  if (hasRelic(store, 'dawn-tea') && m.round > 1) {
    m.player.life = Math.min(m.player.maxLife, m.player.life + 2);
    log('🍵 Dawn Tea restores 2 light.', 'good');
  }
  if (m.round > 1) {
    drawCards(m, 'player', 2 + (hasRelic(store, 'wide-net') ? 1 : 0));
    drawCards(m, 'rival', 2);
  }
  m.intent = planRivalTurn(m, m.rand);
  const lanesHit = [...new Set(m.intent.map((p) => p.lane))].length;
  log(`— Round ${m.round}: ${m.oil} oil. ${m.keeper.keeper.split(',')[0]} commits ${m.intent.length} card(s) across ${lanesHit} lane(s).`);
}

export function cardCost(m, card) {
  const discount = hasRelic(store, 'cheap-first') && m.playedThisRound === 0 ? 1 : 0;
  return Math.max(0, card.cost - discount);
}
export function canPlay(m, card, lane) {
  return m.phase === 'play' && cardCost(m, card) <= m.oil && m.lanes[lane].mine.length < 3;
}

export function playCard(m, uid, lane) {
  const idx = m.player.hand.findIndex((c) => c.uid === uid);
  if (idx < 0) return { ok: false, why: 'That card is not in your hand.' };
  const card = m.player.hand[idx];
  if (m.lanes[lane].mine.length >= 3) return { ok: false, why: 'That lane already holds three lanterns.' };
  const cost = cardCost(m, card);
  if (cost > m.oil) return { ok: false, why: `Needs ${cost} oil — you have ${m.oil}.` };
  m.undoStack.push(JSON.stringify({
    hand: m.player.hand.map((c) => c.uid), oil: m.oil, played: m.playedThisRound,
    life: m.player.life, rivalLife: m.rival.life, deck: m.player.deck.map((c) => c.uid),
    lanes: m.lanes.map((l) => l.mine.map((c) => c.uid)),
  }));
  m.player.hand.splice(idx, 1);
  m.lanes[lane].mine.push(card);
  m.oil -= cost;
  m.playedThisRound += 1;
  m.stats.cards += 1;
  const events = [];
  const intentHere = m.intent.filter((p) => p.lane === lane).map((p) => p.card);
  if (intentHere.some((o) => counters(card.suit, o.suit))) {
    m.stats.counters += 1;
    events.push({ type: 'counter', card });
    log(`▲ Counter! ${card.name} beats her intent in that lane (+${m.optsMine().counterValue}).`, 'good');
  }
  if (card.kw === 'surge') { drawCards(m, 'player', 1); log(`🌊 Surge: ${card.name} draws a card.`); }
  if (card.kw === 'kindle') { m.oil += 1; log(`🔥 Kindle: ${card.name} gives +1 oil.`); }
  if (card.kw === 'mend') {
    const heal = hasRelic(store, 'mend-thread') ? 4 : 2;
    m.player.life = Math.min(m.player.maxLife, m.player.life + heal);
    events.push({ type: 'heal' });
    log(`🩹 Mend: +${heal} light.`, 'good');
  }
  if (card.kw === 'drain') { m.rival.life -= 1; log(`🕯️ Drain: her light dims by 1.`, 'good'); }
  log(`You play ${card.icon} ${card.name} (${card.power}) to lane ${lane + 1}.`);
  m.selectedUid = null;
  return { ok: true, events };
}

export function undo(m) {
  const snap = m.undoStack.pop();
  if (!snap || m.phase !== 'play') return false;
  const s = JSON.parse(snap);
  const all = new Map();
  for (const c of [...m.player.hand, ...m.player.deck, ...m.lanes.flatMap((l) => l.mine)]) all.set(c.uid, c);
  m.player.hand = s.hand.map((u) => all.get(u));
  m.player.deck = s.deck.map((u) => all.get(u));
  s.lanes.forEach((uids, i) => { m.lanes[i].mine = uids.map((u) => all.get(u)); });
  m.oil = s.oil; m.playedThisRound = s.played;
  m.player.life = s.life; m.rival.life = s.rivalLife;
  log('↩ Undone. The river pretends it never happened.');
  return true;
}

// Reveal her intent, fight all three lanes, return a report for the UI.
export function endTurn(m) {
  if (m.phase !== 'play') return null;
  m.phase = 'resolve';
  for (const p of m.intent) {
    m.lanes[p.lane].theirs.push(p.card);
    const i = m.rival.hand.indexOf(p.card);
    if (i >= 0) m.rival.hand.splice(i, 1);
  }
  const suitCounts = {};
  for (const l of m.lanes) for (const c of l.mine) suitCounts[c.suit] = (suitCounts[c.suit] || 0) + 1;
  m.playerFavouredSuit = Object.entries(suitCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const report = [];
  m.lanes.forEach((lane, i) => {
    const r = resolveLane(lane.mine, lane.theirs, { mine: m.optsMine(), theirs: m.optsTheirs() });
    for (const combo of r.my.combos) {
      m.stats.combos += 1;
      if (!m.stats.bestCombo) m.stats.bestCombo = combo.name;
      log(`✦ COMBO ${combo.name} in lane ${i + 1}: +${combo.bonus} power!`, 'combo');
    }
    for (const combo of r.foe.combos) log(`Her combo ${combo.name} in lane ${i + 1}: +${combo.bonus}.`, 'bad');
    m.rival.life -= r.damageToFoe;
    m.player.life -= r.damageToMe;
    m.stats.damage += r.damageToFoe;
    m.stats.taken += r.damageToMe;
    if (r.diff > 0) m.stats.lanesWon += 1;
    log(`Lane ${i + 1}: you ${r.my.total} vs her ${r.foe.total}` +
      (r.damageToFoe ? ` — she takes ${r.damageToFoe} flood damage.` : '') +
      (r.damageToMe ? ` — you take ${r.damageToMe} flood damage.` : '') +
      (r.diff === 0 ? ' — the water holds its breath. Tie.' : ''),
      r.damageToFoe ? 'good' : r.damageToMe ? 'bad' : '');
    report.push(r);
    m.player.discard.push(...lane.mine);
    m.rival.discard.push(...lane.theirs);
  });
  m.intent = [];
  if (m.player.life <= 0 && hasRelic(store, 'second-wind') && !m.secondWindUsed) {
    m.secondWindUsed = true;
    m.player.life = 1;
    log('🌬️ SECOND WIND! You cling to the last lantern at 1 light.', 'combo');
  }
  const outOfCards = !m.player.deck.length && !m.player.hand.length;
  const rivalOut = !m.rival.deck.length && !m.rival.hand.length;
  let outcome = null;
  if (m.rival.life <= 0 && m.player.life > 0) outcome = 'win';
  else if (m.player.life <= 0) outcome = 'lose';
  else if (outOfCards || rivalOut) outcome = m.player.life >= m.rival.life ? 'win' : 'lose';
  return { report, outcome };
}
export function matchScore(m, won) {
  const s = m.stats;
  const rows = [
    ['Flood damage dealt', s.damage * 10],
    ['Lanes won', s.lanesWon * 15],
    ['Combos landed', s.combos * 25],
    ['Counters read correctly', s.counters * 20],
    ['Light remaining', Math.max(0, m.player.life) * 5],
    [won ? 'Night survived' : 'Night endured', won ? 200 : 40],
  ];
  return { rows, total: rows.reduce((a, r) => a + r[1], 0) };
}
