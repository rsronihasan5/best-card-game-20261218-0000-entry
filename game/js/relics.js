// Relics: the second economy. Draft one after every night you survive.
export const RELICS = [
  { id: 'oil-lamp', icon: '🪔', name: 'Everfull Oil Lamp', text: '+1 oil every round.' },
  { id: 'wide-net', icon: '🕸️', name: 'Wide Net', text: 'Draw +1 card each round.' },
  { id: 'counterweight', icon: '⚖️', name: 'Counterweight', text: 'Counter bonus is +3 instead of +2.' },
  { id: 'combo-bell', icon: '🎐', name: 'Combo Chime', text: 'Every combo in your lanes is worth +1 more.' },
  { id: 'iron-shutter', icon: '🛡️', name: 'Iron Shutter', text: 'Your Guard cards block 3 instead of 2.' },
  { id: 'dawn-tea', icon: '🍵', name: 'Dawn Tea', text: 'Restore 2 light at each round start.' },
  { id: 'cheap-first', icon: '🪙', name: 'Ferryman\u2019s Token', text: 'Your first card each round costs 1 less oil.' },
  { id: 'deep-well', icon: '🕳️', name: 'Deep Well', text: '+6 maximum light, healed at once.' },
  { id: 'echo-chamber', icon: '🐚', name: 'Echo Chamber', text: 'Echo cards gain +3 instead of +2.' },
  { id: 'rally-banner', icon: '🚩', name: 'Rally Banner', text: 'Rally gives allies +2 instead of +1.' },
  { id: 'mend-thread', icon: '🧵', name: 'Mending Thread', text: 'Mend restores 4 light instead of 2.' },
  { id: 'second-wind', icon: '🌬️', name: 'Second Wind', text: 'Once per match, survive at 1 light instead of falling.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);
export function hasRelic(state, id) { return state.relics.includes(id); }
