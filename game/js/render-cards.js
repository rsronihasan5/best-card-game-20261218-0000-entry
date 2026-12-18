// Card faces as HTML: big shape, big power, cost orb — legible at thumbnail size.
import { SUITS } from './cards-data.js';
import { cardCost } from './state.js';

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const classes = ['card', card.suit];
  if (opts.mini) classes.push('mini');
  if (opts.playable) classes.push('playable');
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.anim) classes.push(opts.anim);
  const cost = opts.cost ?? card.cost;
  return `<div class="${classes.join(' ')}" ${opts.uid ? `data-action="select" data-uid="${card.uid}"` : ''}
    title="${card.name} — ${card.rules}">
    <div class="top"><div class="cost" title="Oil cost">${cost}</div>
    <div class="shape" title="${suit.label}">${suit.shape}</div></div>
    <div class="art">${card.icon}</div>
    <div class="name">${card.name}</div>
    <div class="suitline">${suit.shape} ${suit.label} · beats ${SUITS[suit.beats].shape} ${SUITS[suit.beats].label}</div>
    <div class="rules">${card.rules}</div>
    ${card.kw ? `<div class="kw">${card.kw}</div>` : ''}
    <div class="power" title="Power">${card.power}</div>
  </div>`;
}
export function intentCardHtml(plan) {
  const suit = SUITS[plan.card.suit];
  return `<div style="position:relative;padding-top:6px">
    <div class="intent-tag">⚠ ${suit.shape} ${suit.label.toUpperCase()}</div>
    <div class="card back mini intent flip" title="Her committed intent: ${suit.label}, cost ${plan.card.cost}, declared power ${plan.card.power}">
      <div class="lantern" style="color:${suit.color}">${suit.shape}</div>
      <div class="backname">${suit.label.toUpperCase()}</div>
      <div style="font-size:13px">cost ${plan.card.cost} · power ${plan.card.power}</div>
    </div></div>`;
}
export function handHtml(m) {
  if (!m.player.hand.length) return '<p style="color:var(--dim);font-style:italic">Your hand is empty — the river took the rest.</p>';
  return m.player.hand.map((card, i) => {
    const cost = cardCost(m, card);
    return `<div style="text-align:center">${cardHtml(card, {
      uid: true, cost, playable: cost <= m.oil && m.phase === 'play',
      selected: m.selectedUid === card.uid, unaffordable: cost > m.oil, anim: 'deal',
    })}<div style="font-size:11px;color:var(--dim);margin-top:3px">key <span class="kbd">${i + 1}</span></div></div>`;
  }).join('');
}
