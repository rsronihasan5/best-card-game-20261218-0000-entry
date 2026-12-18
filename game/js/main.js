// LANTERNFALL entry point: screens, actions, and the turn loop.
import { store, newMatch, startRound, playCard, undo, endTurn, log, matchScore } from './state.js';
import { boardHtml } from './render-board.js';
import { titleHtml, howtoHtml, draftHtml, endHtml } from './render-screens.js';
import { bestHint } from './hint.js';
import { sfx, toggleSound } from './audio.js';
import { toast, comboBanner, sparks } from './fx.js';
import { bindKeys } from './input.js';
import { RELICS } from './relics.js';
import { CARDS } from './cards-data.js';
import { shuffle } from './rng.js';

const app = document.getElementById('app');
let howtoBack = 'quit';

function render() {
  if (store.screen === 'title') app.innerHTML = titleHtml();
  else if (store.screen === 'howto') app.innerHTML = howtoHtml(howtoBack);
  else if (store.screen === 'battle') app.innerHTML = boardHtml(store.match);
  else if (store.screen === 'draft') app.innerHTML = draftHtml();
  else if (store.screen === 'end') {
    app.innerHTML = endHtml(store.lastResult.won, store.lastResult.campaignDone);
  }
  window.scrollTo(0, 0);
}

function startRun(mode) {
  store.mode = mode;
  store.relics = []; store.drafted = []; store.score = 0; store.wins = 0;
  store.endlessWave = 1; store.endlessLife = null;
  store.night = mode === 'quick' ? 5 : 1;
  newMatch(mode, store.night);
  store.screen = 'battle';
  sfx.deal();
render();
}
function finishMatch(outcome) {
  const m = store.match;
  const won = outcome === 'win';
  const { total } = matchScore(m, won);
  store.score += total;
  if (won) store.wins += 1;
  const campaignDone = won && m.mode === 'campaign' && store.night >= 5;
  store.lastResult = { won, campaignDone };
  if (m.mode === 'endless') store.endlessLife = Math.max(1, m.player.life);
  store.screen = 'end';
  if (won) { sfx.win(); sparks(22); } else sfx.lose();
  render();
}
function makeDraft() {
  const rand = store.match.rand;
  const relicPool = RELICS.filter((r) => !store.relics.includes(r.id));
  store.draftChoices = {
    stage: 'relic',
    relics: shuffle(relicPool, rand).slice(0, 3).map((r) => r.id),
    cards: shuffle(CARDS, rand).slice(0, 3).map((c) => c.id),
  };
  store.screen = 'draft';
  render();
}
function nextNight() {
  if (store.mode === 'endless') {
    store.endlessWave += 1;
    store.night = Math.min(5, 1 + (store.endlessWave - 1) % 5);
    newMatch('endless', store.night, Date.now() % 100000 + store.endlessWave * 131);
  } else {
    store.night += 1;
    newMatch('campaign', store.night);
  }
  store.screen = 'battle';
  sfx.deal();
  render();
}

function doPlay(uid, lane) {
  const m = store.match;
  const result = playCard(m, uid, lane);
  if (!result.ok) { toast(result.why); return; }
  sfx.play();
  for (const e of result.events) {
    if (e.type === 'counter') { sfx.counter(); comboBanner('▲ COUNTER! +2'); }
    if (e.type === 'heal') sfx.heal();
  }
  render();
}
function doEndTurn() {
  const m = store.match;
  if (!m || m.phase !== 'play') return;
  const { report, outcome } = endTurn(m);
  const combos = report.flatMap((r) => r.my.combos);
  if (combos.length) { sfx.combo(); comboBanner('✦ ' + combos[0].name + ' ✦'); sparks(14); }
  else if (report.some((r) => r.damageToMe > 0)) sfx.hurt();
  else sfx.play();
  render();
  setTimeout(() => {
    if (outcome) finishMatch(outcome);
    else { startRound(m); sfx.deal(); render(); }
  }, 1500);
}

const actions = {
  'start': (el) => startRun(el.dataset.mode),
  'difficulty': (el) => { store.difficultyKey = el.dataset.key; render(); },
  'howto': () => { howtoBack = store.screen === 'battle' ? 'back-battle' : 'quit'; store.screen = 'howto'; render(); },
  'back-battle': () => { store.screen = 'battle'; render(); },
  'quit': () => { store.screen = 'title'; store.match = null; render(); },
  'sound': () => { toast(toggleSound() ? '🔊 Sound on' : '🔇 Sound off'); render(); },
  'select': (el) => {
    const m = store.match;
    const uid = Number(el.dataset.uid);
    m.selectedUid = m.selectedUid === uid ? null : uid;
    sfx.deal(); render();
  },
  'lane': (el) => {
    const m = store.match;
    if (m.selectedUid) doPlay(m.selectedUid, Number(el.dataset.lane));
  },
  'end-turn': () => doEndTurn(),
  'undo': () => { if (undo(store.match)) { sfx.deal(); render(); } },
  'hint': () => { const hint = bestHint(store.match); log(hint, 'combo'); toast(hint); render(); },
  'to-draft': () => makeDraft(),
  'draft-relic': (el) => {
    store.relics.push(el.dataset.id);
    store.draftChoices.stage = 'card';
    sfx.draft(); render();
  },
  'draft-card': (el) => { store.drafted.push(el.dataset.id); sfx.draft(); nextNight(); },
  'rematch': () => {
    if (store.mode === 'campaign' && store.lastResult.won) { startRun('campaign'); return; }
    if (store.mode === 'endless') { startRun('endless'); return; }
    newMatch(store.mode, store.night, Date.now() % 100000);
    store.screen = 'battle'; render();
  },
};
app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) actions[el.dataset.action](el, event);
});
bindKeys((kind, arg) => {
  if (store.screen !== 'battle') return;
  const m = store.match;
  if (kind === 'pick' && m.player.hand[arg]) { m.selectedUid = m.player.hand[arg].uid; render(); }
  else if (kind === 'lane' && m.selectedUid) doPlay(m.selectedUid, arg);
  else if (kind === 'end-turn') doEndTurn();
  else if (kind === 'undo' && undo(m)) render();
  else if (kind === 'hint') actions.hint();
  else if (kind === 'deselect') { m.selectedUid = null; render(); }
});
render();
window.__lanternfall = { store }; // dev/screenshot hook: inspect live state in console
