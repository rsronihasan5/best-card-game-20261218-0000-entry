// Five nights, five Keepers of the Flood. Each telegraphs a favoured suit.
export const LANES = [
  { id: 'west', name: 'WEST FORD', sub: 'shallow stones · Q' },
  { id: 'bell', name: 'BELL BRIDGE', sub: 'the tolling span · W' },
  { id: 'east', name: 'EAST STEPS', sub: 'drowned stairs · E' },
];
export const NIGHTS = [
  { keeper: 'THE POND WIDOW', face: '👵', suit: 'tide', life: 26,
    say: '“Mind the puddles, dear. They mind you back.”' },
  { keeper: 'BARON BRIAR', face: '🎩', suit: 'thorn', life: 29,
    say: '“Every hedge in this town pays me rent.”' },
  { keeper: 'SISTER TOLL', face: '🔔', suit: 'bell', life: 32,
    say: '“I ring for every lantern. Yours is next.”' },
  { keeper: 'THE EMBER TAXMAN', face: '🧾', suit: 'ember', life: 35,
    say: '“Warmth is taxable. Pay in light.”' },
  { keeper: 'MOTHER VANE, KEEPER OF THE FLOOD', face: '🌊', suit: 'tide', life: 40,
    say: '“Nine lanterns, little keeper. I only need the river.”' },
];
export const DIFFICULTIES = {
  calm:    { label: 'Calm',    rivalOil: -1, rivalLife: -4, smart: 0.35, blurb: 'A gentle flood. Learn the wheel.' },
  standard:{ label: 'Standard',rivalOil: 0,  rivalLife: 0,  smart: 0.7,  blurb: 'The river as it is.' },
  tempest: { label: 'Tempest', rivalOil: 1,  rivalLife: 5,  smart: 1,    blurb: 'Mother Vane at full strength.' },
};
