// The flood table: keeper, three lanes with intent, your hand, live log.
import { LANES } from './campaign.js';
import { SUITS } from './cards-data.js';
import { laneScore } from './combat.js';
import { cardHtml, intentCardHtml, handHtml } from './render-cards.js';
import { relicById } from './relics.js';
import { store } from './state.js';
import { soundOn } from './audio.js';

function laneHtml(m, i) {
  const lane = m.lanes[i];
  const intent = m.intent.filter((p) => p.lane === i);
  const theirCards = m.phase === 'play' ? intent.map((p) => p.card) : lane.theirs;
  const myScore = laneScore(lane.mine, theirCards, m.optsMine());
  const foeScore = laneScore(theirCards, lane.mine, m.optsTheirs());
  const diff = myScore.total - foeScore.total;
  const verdict = !lane.mine.length && !theirCards.length
    ? 'Open water — claim it or concede it'
    : diff > 0 ? `▲ You hold this lane by ${diff} — she floods for ${Math.min(diff, 7)}`
    : diff < 0 ? `▼ She holds this lane by ${-diff} — you flood for ${Math.min(-diff, 7)}`
    : 'Dead even — nobody floods';
  const combos = myScore.combos.map((c) => `✦ ${c.name} +${c.bonus}`).join(' · ');
  return `<section class="lane ${m.selectedUid ? 'targetable' : ''} ${diff > 0 ? 'winning' : diff < 0 ? 'losing' : ''}"
      data-action="lane" data-lane="${i}">
    <h3>${LANES[i].name}</h3><div class="sub">${LANES[i].sub}</div>
    <div class="row">${m.phase === 'play'
      ? intent.map(intentCardHtml).join('')
      : lane.theirs.map((c) => cardHtml(c, { mini: true, anim: 'flip' })).join('')}</div>
    <div class="versus"><div class="bar"></div>
      <div class="score"><span class="you">🏮 ${myScore.total}</span> vs <span class="foe">🌊 ${foeScore.total}</span></div>
      <div class="bar"></div></div>
    <div class="verdict ${diff > 0 ? 'good' : diff < 0 ? 'bad' : 'tie'}">${verdict}${combos ? `<br>${combos}` : ''}</div>
    <div class="row">${lane.mine.map((c) => cardHtml(c, { mini: true, anim: 'snap' })).join('')}</div>
  </section>`;
}

export function boardHtml(m) {
  const oilPips = '●'.repeat(Math.min(m.oil, 9)) + '○'.repeat(Math.max(0, 7 - m.oil));
  const relics = store.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic-chip" title="${r.text}">${r.icon} ${r.name}</span>`;
  }).join('');
  return `
  <div class="topbar">
    <div class="brand">🏮 LANTERNFALL<small>NINE LANTERNS OVER THE FLOOD</small></div>
    <span class="chip">🌙 Night <b>${m.night}${m.mode === 'campaign' ? ' / 5' : ''}</b></span>
    <span class="chip">Round <b>${m.round}</b></span>
    <span class="chip">⭐ Score <b>${store.score}</b></span>
    <span class="chip">🃏 Your deck <b>${m.player.deck.length}</b> · hers <b>${m.rival.deck.length}</b></span>
    <div class="spacer"></div>
    <button class="btn ghost small" data-action="howto">? How to play</button>
    <button class="btn ghost small" data-action="sound">${soundOn ? '🔊 Sound on' : '🔇 Sound off'}</button>
    <button class="btn ghost small" data-action="quit">✕ Quit</button>
  </div>
  <div class="keeper">
    <div class="face floaty">${m.keeper.face}</div>
    <div><div class="who">${m.keeper.keeper}</div>
      <div class="say">${m.keeper.say} · favours ${SUITS[m.keeper.suit].shape} ${SUITS[m.keeper.suit].label} · intent shown face-down, suit + power declared</div></div>
    <div class="life"><div class="num">🌊 ${Math.max(0, m.rival.life)}</div><div class="lbl">HER LIGHT</div>
      <div class="meter"><i style="width:${Math.max(0, m.rival.life / m.rival.maxLife * 100)}%"></i></div></div>
  </div>
  <div class="lanes">${[0, 1, 2].map((i) => laneHtml(m, i)).join('')}</div>
  <div class="side">
    <div class="handwrap">
      <div class="controls">
        <span class="oil">🪔 Oil ${m.oil} <span class="pips">${oilPips}</span></span>
        <span class="chip">🏮 Your light <b>${Math.max(0, m.player.life)} / ${m.player.maxLife}</b></span>
        <span style="color:var(--dim);font-size:13.5px">${m.selectedUid
          ? 'Now click a lane (or press Q / W / E) to play it there.'
          : 'Click a card, then a lane. Counter her declared suit: ▲&gt;◆&gt;★&gt;●&gt;▲ (+2).'}</span>
        <div class="spacer" style="flex:1"></div>
        <button class="btn ghost small" data-action="hint">🏮 Hint <span class="kbd">H</span></button>
        <button class="btn ghost small" data-action="undo" ${m.undoStack.length ? '' : 'disabled'}>↩ Undo <span class="kbd">U</span></button>
        <button class="btn ${m.phase === 'play' ? 'glow' : ''}" data-action="end-turn" ${m.phase === 'play' ? '' : 'disabled'}>
          🌊 End Turn — face the flood <span class="kbd">Enter</span></button>
      </div>
      <div class="hand">${handHtml(m)}</div>
      ${relics ? `<div class="relics">${relics}</div>` : ''}
    </div>
    <div>
      <div class="log" id="log">${store.log.map((e) => `<div class="${e.cls}">${e.msg}</div>`).join('')}</div>
      <div class="chip" style="margin-top:9px;display:block;line-height:1.5;font-size:12.5px">Counter wheel: <b style="color:#ff6a4d">▲ Ember</b> burns
        <b style="color:#57d977">◆ Thorn</b> chokes <b style="color:#f2c14e">★ Bell</b> stills
        <b style="color:#3fb7e8">● Tide</b> drowns ▲</div>
    </div>
  </div>`;
}
