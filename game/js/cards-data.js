// The 44 lantern-cards. Suits are colour + shape; the wheel: Ember burns Thorn,
// Thorn chokes Bell, Bell stills Tide, Tide drowns Ember. Counter = +2 power.
export const SUITS = {
  ember: { label: 'Ember', shape: '▲', color: '#ff6a4d', beats: 'thorn', verb: 'burns' },
  thorn: { label: 'Thorn', shape: '◆', color: '#57d977', beats: 'bell', verb: 'chokes' },
  bell:  { label: 'Bell',  shape: '★', color: '#f2c14e', beats: 'tide', verb: 'stills' },
  tide:  { label: 'Tide',  shape: '●', color: '#3fb7e8', beats: 'ember', verb: 'drowns' },
};
export const KEYWORDS = {
  guard:  'Guard — flood damage in this lane −2',
  surge:  'Surge — draw a card',
  kindle: 'Kindle — gain 1 oil now',
  mend:   'Mend — restore 2 lantern light',
  pierce: 'Pierce — ignores rival Guard',
  echo:   'Echo — +2 power beside an ally',
  rally:  'Rally — allies in this lane +1',
  drain:  'Drain — rival loses 1 light',
};
// [name, suit, oil cost, power, icon, keyword]
const RAW = [
  ['Cinder Sprite','ember',1,2,'🔥','kindle'], ['Ash Runner','ember',1,3,'🏃',''],
  ['Coal Hound','ember',2,4,'🐕','guard'], ['Forge Widow','ember',2,3,'⚒️','kindle'],
  ['Ember Kite','ember',2,4,'🪁','echo'], ['Lantern Fox','ember',3,5,'🦊','surge'],
  ['Kiln Giant','ember',4,7,'🌋','guard'], ['Spark Dancer','ember',1,2,'✨','echo'],
  ['Hearth Guard','ember',2,3,'🛡️','guard'], ['Phoenix Postman','ember',3,5,'📮','surge'],
  ['Wildfire Choir','ember',4,6,'🎶','rally'], ['Last Match','ember',1,4,'🕯️','drain'],
  ['Pond Skater','tide',1,2,'💧','surge'], ['Reed Fisher','tide',1,3,'🎣',''],
  ['Flood Eel','tide',2,4,'🐍','pierce'], ['Rain Accountant','tide',2,3,'☔','kindle'],
  ['Moon Jelly','tide',2,4,'🪼','mend'], ['Ferryman','tide',3,5,'⛵','surge'],
  ['Drowned Bell Diver','tide',3,6,'🤿','pierce'], ['Mist Cartographer','tide',2,3,'🗺️','echo'],
  ['Tide Wall','tide',3,4,'🌊','guard'], ['River Mother','tide',4,7,'👵','mend'],
  ['Undertow Twins','tide',3,5,'👯','echo'], ['Cold Current','tide',1,2,'🧊','drain'],
  ['Briar Child','thorn',1,2,'🌱','echo'], ['Hedge Witch','thorn',2,4,'🧙','mend'],
  ['Root Collector','thorn',1,3,'🫚','kindle'], ['Thorn Knight','thorn',3,6,'♞','guard'],
  ['Ivy Librarian','thorn',2,3,'📚','surge'], ['Bramble Boar','thorn',2,5,'🐗',''],
  ['Old Orchard','thorn',4,6,'🌳','rally'], ['Seed Smuggler','thorn',1,2,'🌰','surge'],
  ['Venom Gardener','thorn',3,5,'🌿','drain'], ['Moss Giant','thorn',4,8,'🗿','guard'],
  ['Rose Duelist','thorn',2,4,'🌹','pierce'], ['Nightshade Aunt','thorn',3,5,'🍇','echo'],
  ['Bell Ringer','bell',1,2,'🔔','rally'], ['Chime Thief','bell',1,3,'🦝','surge'],
  ['Tower Keeper','bell',2,4,'🗼','guard'], ['Peal Singer','bell',2,3,'🎤','echo'],
  ['Bronze Saint','bell',3,6,'🗽','mend'], ['Clockwork Monk','bell',2,4,'⏰','kindle'],
  ['Great Bell','bell',4,7,'🛎️','rally'], ['Echo Bat','bell',1,2,'🦇','echo'],
  ['Funeral Drummer','bell',3,5,'🥁','drain'], ['Glass Chorister','bell',2,4,'🎵','surge'],
  ['Iron Verger','bell',3,5,'⚜️','guard'], ['Midnight Toll','bell',4,6,'🌙','pierce'],
];
export const CARDS = RAW.map(([name, suit, cost, power, icon, kw], i) => ({
  id: 'c' + i, name, suit, cost, power, icon, kw,
  rules: kw ? KEYWORDS[kw] : 'No trick. Just honest light.',
}));
export const cardById = (id) => CARDS.find((c) => c.id === id);
export function counters(attackerSuit, defenderSuit) {
  return SUITS[attackerSuit].beats === defenderSuit;
}
