// words.js — the 21 homophone sets. Each set holds three spellings that sound
// exactly alike, each with a short meaning. A round shows one meaning and asks
// the player to pick the spelling that matches it.

export const HOMOPHONE_SETS = [
  [
    { word: 'pair', def: 'two of a kind' },
    { word: 'pear', def: 'a fruit' },
    { word: 'pare', def: 'to trim off the skin' },
  ],
  [
    { word: 'right', def: 'correct' },
    { word: 'write', def: 'to put words on paper' },
    { word: 'rite', def: 'a ceremony' },
  ],
  [
    { word: 'to', def: 'toward' },
    { word: 'too', def: 'also; too much' },
    { word: 'two', def: 'the number 2' },
  ],
  [
    { word: 'their', def: 'belonging to them' },
    { word: 'there', def: 'in that place' },
    { word: "they're", def: 'they are' },
  ],
  [
    { word: 'cent', def: 'a coin' },
    { word: 'scent', def: 'a smell' },
    { word: 'sent', def: 'did send' },
  ],
  [
    { word: 'for', def: 'in favour of' },
    { word: 'fore', def: 'at the front' },
    { word: 'four', def: 'the number 4' },
  ],
  [
    { word: 'heal', def: 'to make well' },
    { word: 'heel', def: 'back of the foot' },
    { word: "he'll", def: 'he will' },
  ],
  [
    { word: 'rain', def: 'water from the sky' },
    { word: 'reign', def: 'to rule as king or queen' },
    { word: 'rein', def: 'a strap to guide a horse' },
  ],
  [
    { word: 'site', def: 'a place' },
    { word: 'sight', def: 'what you see' },
    { word: 'cite', def: 'to quote' },
  ],
  [
    { word: 'wear', def: 'to have clothes on' },
    { word: 'ware', def: 'goods for sale' },
    { word: 'where', def: 'in what place' },
  ],
  [
    { word: 'way', def: 'a path' },
    { word: 'weigh', def: 'to measure heaviness' },
    { word: 'whey', def: 'liquid from milk' },
  ],
  [
    { word: 'vain', def: 'too proud' },
    { word: 'vein', def: 'a blood vessel' },
    { word: 'vane', def: 'a weather arrow' },
  ],
  [
    { word: 'peak', def: 'mountain top' },
    { word: 'peek', def: 'a quick look' },
    { word: 'pique', def: 'to stir interest' },
  ],
  [
    { word: 'oar', def: 'a rowing paddle' },
    { word: 'or', def: 'either this...' },
    { word: 'ore', def: 'rock with metal' },
  ],
  [
    { word: 'seas', def: 'oceans' },
    { word: 'sees', def: 'looks at' },
    { word: 'seize', def: 'to grab' },
  ],
  [
    { word: 'yew', def: 'a tree' },
    { word: 'ewe', def: 'a female sheep' },
    { word: 'you', def: 'yourself' },
  ],
  [
    { word: 'by', def: 'next to' },
    { word: 'buy', def: 'to purchase' },
    { word: 'bye', def: 'goodbye' },
  ],
  [
    { word: 'meat', def: 'food from animals' },
    { word: 'meet', def: 'to come together' },
    { word: 'mete', def: 'to hand out, as punishment' },
  ],
  [
    { word: 'knew', def: 'did know' },
    { word: 'new', def: 'not old' },
    { word: 'gnu', def: 'a wild ox' },
  ],
  [
    { word: 'raise', def: 'to lift' },
    { word: 'rays', def: 'beams of light' },
    { word: 'raze', def: 'to tear down' },
  ],
  [
    { word: 'meddle', def: 'to interfere' },
    { word: 'metal', def: 'iron, steel...' },
    { word: 'mettle', def: 'courage, spirit' },
  ],
];

export const TOTAL_SETS = HOMOPHONE_SETS.length;
