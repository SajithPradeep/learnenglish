// Letters, words, worlds and levels.
// [letter, picture word, emoji, how the letter is *spoken* (so the voice says "ay", not "a")]
const ALPHA = [
  ['A', 'Apple', '🍎', 'ay'], ['B', 'Bear', '🐻', 'bee'], ['C', 'Cat', '🐱', 'see'], ['D', 'Dog', '🐶', 'dee'],
  ['E', 'Elephant', '🐘', 'ee'], ['F', 'Frog', '🐸', 'eff'], ['G', 'Grapes', '🍇', 'jee'], ['H', 'House', '🏠', 'aitch'],
  ['I', 'Ice cream', '🍦', 'eye'], ['J', 'Juice', '🧃', 'jay'], ['K', 'Kite', '🪁', 'kay'], ['L', 'Lion', '🦁', 'el'],
  ['M', 'Monkey', '🐵', 'em'], ['N', 'Nose', '👃', 'en'], ['O', 'Octopus', '🐙', 'oh'], ['P', 'Penguin', '🐧', 'pee'],
  ['Q', 'Queen', '👑', 'cue'], ['R', 'Rainbow', '🌈', 'are'], ['S', 'Snake', '🐍', 'ess'], ['T', 'Turtle', '🐢', 'tee'],
  ['U', 'Umbrella', '☂️', 'you'], ['V', 'Violin', '🎻', 'vee'], ['W', 'Whale', '🐳', 'double you'], ['X', 'Box', '📦', 'ex'],
  ['Y', 'Yo-yo', '🪀', 'why'], ['Z', 'Zebra', '🦓', 'zee'],
];
const SPOKEN = {};
ALPHA.forEach(([c, , , s]) => { SPOKEN[c] = s; SPOKEN[c.toLowerCase()] = s; });

const WORDS = [
  ['cat', '🐱'], ['dog', '🐶'], ['sun', '☀️'], ['hat', '🎩'], ['bus', '🚌'], ['pig', '🐷'], ['cup', '🥤'], ['bed', '🛏️'],
  ['fox', '🦊'], ['bat', '🦇'], ['hen', '🐔'], ['ant', '🐜'], ['egg', '🥚'], ['map', '🗺️'], ['pen', '🖊️'], ['cow', '🐮'],
  ['fish', '🐟'], ['frog', '🐸'], ['tree', '🌳'], ['star', '⭐'], ['moon', '🌙'], ['duck', '🦆'], ['bird', '🐦'],
  ['cake', '🍰'], ['ball', '⚽'], ['book', '📖'],
];

const WORLDS = [
  { id: 'upper', name: 'ABC Hills', short: 'ABC', icon: '⛰️', blurb: 'Big letters' },
  { id: 'lower', name: 'abc Beach', short: 'abc', icon: '🏖️', blurb: 'Little letters' },
  { id: 'words', name: 'Word Woods', short: 'Words', icon: '🌳', blurb: 'Spell words' },
];

const LEVELS = [];
ALPHA.forEach(([c, word, emoji]) => LEVELS.push({ id: 'U-' + c, world: 'upper', glyphs: [c], title: c, word, emoji, sticker: emoji }));
ALPHA.forEach(([c, word, emoji]) => LEVELS.push({ id: 'L-' + c.toLowerCase(), world: 'lower', glyphs: [c.toLowerCase()], title: c.toLowerCase(), word, emoji, sticker: emoji }));
WORDS.forEach(([w, emoji]) => LEVELS.push({ id: 'W-' + w, world: 'words', glyphs: w.split(''), title: w, word: w, emoji, sticker: emoji }));
LEVELS.forEach((l, i) => { l.index = i; });

// What the mascot says when a level opens.
function introLine(l) {
  if (l.world === 'upper') return `This is the big letter ${l.title}! ${l.title} is for ${l.word}!`;
  if (l.world === 'lower') return `This is the little letter ${l.title}! ${SPOKEN[l.title]} is for ${l.word}!`;
  return `${l.word}! Let's spell it! ${l.glyphs.map(g => SPOKEN[g]).join(', ')}. ${l.word}!`;
}

const PRAISE = ['Nice job!', 'Wow, great!', 'Super!', 'You rock!', 'Awesome!', 'Fantastic!', 'Yay!', 'Brilliant!'];
const KEEP_GOING = ['Keep going!', 'You are doing great!', 'Almost there!', 'Follow the dots!'];
const SILLY = ['Hee hee, that tickles!', 'Boop! Do it again!', 'I love letters!', 'Wanna write with me?', 'Bloop bloop!', 'Ooh, you found me!'];

const RANKS = [
  { at: 0, name: 'Egg Cracker', icon: '🥚' }, { at: 8, name: 'Little Chick', icon: '🐣' },
  { at: 24, name: 'Letter Explorer', icon: '🧭' }, { at: 48, name: 'Pencil Pro', icon: '✏️' },
  { at: 80, name: 'Letter Hero', icon: '🦸' }, { at: 120, name: 'Word Wizard', icon: '🧙' },
  { at: 170, name: 'Champion', icon: '🏆' }, { at: 210, name: 'Legend', icon: '👑' },
];
