// Title, tutorial, relic/card draft, win and loss screens.
import { DIFFICULTIES } from './campaign.js';
import { SUITS, CARDS } from './cards-data.js';
import { cardHtml } from './render-cards.js';
import { relicById } from './relics.js';
import { store, matchScore } from './state.js';

export function titleHtml() {
  const wheel = ['ember', 'thorn', 'bell', 'tide'].map((s) =>
    `<span class="w" style="border-color:${SUITS[s].color};color:${SUITS[s].color}">${SUITS[s].shape} ${SUITS[s].label}</span>
     <span class="arr">${SUITS[s].verb} →</span>`).join('').replace(/<span class="arr">[^<]*<\/span>$/, '');
  const diffs = Object.entries(DIFFICULTIES).map(([key, d]) =>
    `<button class="diff ${store.difficultyKey === key ? 'on' : ''}" data-action="difficulty" data-key="${key}"
      title="${d.blurb}">${d.label}</button>`).join('');
  return `<div class="hero rise">
    <div class="lanterns">🏮🏮🏮</div>
    <h1>LANTERNFALL</h1>
    <div class="tag">Nine lanterns over the flood. One river that wants them all.</div>
    <p class="sub">A lane-duelling card game against <b>Mother Vane, Keeper of the Flood</b>.
      She commits her cards <b>face-down first</b> — suit and power declared — then you counter-play
      across three drowned lanes. Spend oil, land named combos, draft relics, survive five nights.</p>
    <div class="wheel">${wheel}<span class="w" style="color:var(--gold2)">counter = +2 power</span></div>
    <div class="modes">
      <button class="mode" data-action="start" data-mode="campaign"><div class="ic">🌙</div>
        <h3>Five Nights</h3><p>The campaign. Five Keepers, five floods. Draft a relic and a card after every night you survive.</p></button>
      <button class="mode" data-action="start" data-mode="quick"><div class="ic">⚔️</div>
        <h3>Quick Duel</h3><p>One duel against Mother Vane at full strength. Ten minutes, no mercy, rematch button included.</p></button>
      <button class="mode" data-action="start" data-mode="endless"><div class="ic">🌊</div>
        <h3>Endless Flood</h3><p>Wave after wave, your light carries over, her light grows. How many nights can one keeper hold?</p></button>
    </div>
    <div class="diffrow"><span style="color:var(--dim)">Difficulty:</span>${diffs}
      <button class="btn ghost small" data-action="howto">📖 How to play</button></div>
    <p class="sub" style="font-size:13.5px">Mouse or keys: <span class="kbd">1–5</span> pick a card ·
      <span class="kbd">Q</span><span class="kbd">W</span><span class="kbd">E</span> play to a lane ·
      <span class="kbd">Enter</span> end turn · <span class="kbd">U</span> undo · <span class="kbd">H</span> hint.
      44 original cards · 12 relics · plays fully offline.</p>
  </div>`;
}

export function howtoHtml(back) {
  return `<div class="panel rise"><h2>📖 How to keep the lanterns lit</h2>
    <p class="lede">Each round she plays first — face-down. You play second, with full knowledge. That is the whole game, and it is enough.</p>
    <div class="howto">
      <div><b>1 · Read her intent.</b> Her committed cards sit in the lanes showing suit shape, oil cost and declared power. A ⚠ WILL PLAY tag names the suit to counter.</div>
      <div><b>2 · Counter the wheel.</b> ▲ Ember burns ◆ Thorn, ◆ chokes ★ Bell, ★ stills ● Tide, ● drowns ▲. A countering card gains +2 power in that lane.</div>
      <div><b>3 · Spend oil.</b> You start at 3 oil, +1 each round up to 7. Card costs are the gold orb. Kindle refunds, Surge draws, Mend heals, Drain dims her.</div>
      <div><b>4 · Win lanes, flood her.</b> After you end the turn, each lane compares power. The loser takes the difference as flood damage (max 7, Guard blocks 2, Pierce ignores Guard). Ties flood nobody.</div>
      <div><b>5 · Land combos.</b> Two of a suit (+2), three of a suit (+5), three different suits — RAINBOW OF LANTERNS (+4), rising costs 1-2-3 (+3), and more. The game announces them.</div>
      <div><b>6 · Draft and deepen.</b> Survive a night, draft 1 of 3 relics and 1 of 3 cards. Relics bend the rules; drafted cards join your deck for the rest of the run.</div>
    </div>
    <p class="lede mt">Reduce her light to 0 before yours goes out. Out of cards? Higher light wins.
      Stuck? The 🏮 Hint lantern brute-forces every legal line against her intent. Undo is free until you end the turn.</p>
    <div class="center mt"><button class="btn" data-action="${back}">🏮 Back</button></div></div>`;
}

export function draftHtml() {
  const d = store.draftChoices;
  if (d.stage === 'relic') {
    return `<div class="panel rise"><div class="endface">🏮</div>
      <h2>Night ${store.night} survived — draft a relic</h2>
      <p class="lede">The town presses a gift into your hands. Choose one; the river chooses the rest.
        Relics owned: ${store.relics.length ? store.relics.map((id) => relicById(id).icon).join(' ') : 'none yet'}.</p>
      <div class="draft">${d.relics.map((id) => { const r = relicById(id); return `
        <button class="relic-card" data-action="draft-relic" data-id="${id}">
          <div class="ic">${r.icon}</div><h3>${r.name}</h3><p>${r.text}</p></button>`; }).join('')}
      </div></div>`;
  }
  return `<div class="panel rise"><div class="endface">🃏</div>
    <h2>Now draft a card for your deck</h2>
    <p class="lede">It joins your 24-card lantern deck for every night to come. Counter her favoured suit, or chase a combo.</p>
    <div class="draft" style="justify-items:center">${d.cards.map((id) => {
      const c = CARDS.find((x) => x.id === id);
      return `<button class="relic-card" data-action="draft-card" data-id="${id}" style="padding:12px">
        ${cardHtml(c)}<p style="margin-top:9px">Add ${c.name}</p></button>`;
    }).join('')}</div></div>`;
}

export function endHtml(won, campaignDone) {
  const m = store.match;
  const { rows, total } = matchScore(m, won);
  const title = campaignDone ? '🌅 DAWN OVER THE RIVER'
    : won ? '🏮 THE LANTERNS HOLD!' : '🌊 THE FLOOD TAKES THE TOWN';
  const lede = campaignDone
    ? 'Five nights, five Keepers, nine lanterns still burning. Mother Vane bows to the current and lets the town keep its light — until next flood season.'
    : won ? `${m.keeper.keeper} retreats into the mist. Your light: ${Math.max(0, m.player.life)}. Hers: gone.`
    : `Your last lantern gutters out in round ${m.round}. ${m.keeper.say} The river is patient. So are you — rematch?`;
  return `<div class="panel rise"><div class="endface">${won ? '🏮🎉🏮' : '🌊🕯️🌊'}</div>
    <h2>${title}</h2><p class="lede">${lede}</p>
    <div class="breakdown">${rows.map(([k, v]) => `<div class="row"><span>${k}</span><b>${v}</b></div>`).join('')}
      <div class="row total"><span>Match score</span><b>${total}</b></div>
      <div class="row"><span>Run score</span><b>${store.score}</b></div>
      ${m.stats.bestCombo ? `<div class="row"><span>Best combo</span><b>✦ ${m.stats.bestCombo}</b></div>` : ''}
    </div>
    <div class="center mt" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
      ${won && !campaignDone && m.mode !== 'quick'
        ? '<button class="btn glow" data-action="to-draft">🎁 Draft &amp; face the next night</button>' : ''}
      <button class="btn" data-action="rematch">↻ Rematch</button>
      <button class="btn ghost" data-action="quit">🏠 Title screen</button>
    </div></div>`;
}
