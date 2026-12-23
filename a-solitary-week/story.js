// story.js: shots, narration, stamps. Every spoken and captioned word is Rohan's own; nothing here may be reworded.
// Two cuts share one timeline: the 40 s sample (default) and the longer cut (?cut=full).
const FULL = new URLSearchParams(globalThis.location?.search || '').get('cut') === 'full';
export const BEAT = .5;
const ALL = [ // start, id, storyboard time, framing, note
  [0, 'window', 1.3, 'Full, slow push', 'His noble pose. She taps her foot.'],
  [2, 'profile', 3.6, 'Close-up', 'The pencil he is nibbling looks at us.'],
  [4, 'title', 5, 'Full, locked', 'Door shut. He celebrates. The furniture exchanges looks.'],
  [5.5, 'robbed', 9.6, 'Medium', 'How it used to be. The gooseflesh arrives as actual geese.'],
  [10.5, 'blanket', 12.6, 'From above', 'How it is now. One man, whole blanket.'],
  [13.5, 'snooze', 16.55, 'Insert, punch-ins', 'The clock is flattened, faster and faster. Day, night, day.'],
  [19.5, 'fridge1', 21.5, 'Full, locked', 'A feast. The fridge beams.'],
  [23, 'fridge2', 25, 'Same shot', 'One lemon. The fridge is asleep. He is a puddle.'],
  [27, 'read', 29.4, 'Medium', 'The lamp reads over his shoulder.'],
  [31.5, 'dark', 35.4, 'Same shot, very long', 'He plumps, kicks, mumbles, lamp off. His "goodnight" drifts away into the dark. Eyes open.'],
  [47.75, 'terror', 49.2, 'Extreme close-up', 'His "goodnight" floats back into his ear.'],
  [50, 'return', 51.6, 'Medium-full, no words', 'She wheels her suitcase in. He points at it, then at the door, hopeful.'],
  [52.25, 'stare', 53, 'Extreme close-up, no words', 'The band stops. Nobody blinks.'],
  [53.5, 'porch', 55.6, 'Full, iris out', 'Outside in his blanket. The suitcase waves.'],
];
// The sample stops the moment he switches off the light, mid-sentence, then the card.
export const CUT = 37.25;
export const SHOTS = FULL ? ALL : [...ALL.filter(s => s[0] < CUT), [CUT, 'end', 39, 'Card', 'Lights out. The suitcase waves us over.']];
export const DUR = FULL ? 60 : 40;
const TEXT = [ // id, start, [[offset, caption]...]: "Pro:" and "Con:" are on the stamp, so captions start after them
  ['v01', .25, [[0, 'If I was not around, she says,'], [1.88, 'you would be bored stiff within the week.']]],
  ['v02', 5.6, [[.4, 'You are not woken up by an AC draught'], [2.75, 'gooseflesh-ing its way up your limbs'], [4.82, 'because you have been robbed of your portion of the blanket.']]],
  ['v03', 13.65, [[.4, 'Sole control of the blanket may lead to'], [2.75, 'an injudicious use of the ‘snooze alarm’ button.']]],
  ['v04', 19.65, [[.35, 'Every day, you can decide what you want to eat.']]],
  ['v05', 23.15, [[.35, 'Every day, you have to decide what you want to eat.']]],
  ['v06', 27.15, [[.35, 'You can keep the lights on and read,'], [2.5, 'as late into the night as you wish.']]],
  ['v07', 31.8, [[.4, 'When you plump your pillow,'], [1.62, 'kick out the blanket'], [2.62, 'and mumble goodnight as you switch off the light,'], [5.05, 'you do feel a little sad when the words are lost'], [7.68, 'in the silent gloom of the invading darkness.']]],
  ['v08', 43.25, [[0, 'You do, of course, feel a great deal worse'], [3, 'when a raspy voice near your ear'], [4.45, 'whispers it back at you….']]],
  ['v09', 53.65, [[0, 'And thus was my name added to the list'], [2.4, 'of those who have perished in the dogged pursuit of science.']]],
];
export const LINES = FULL ? TEXT : TEXT.filter(l => l[1] < CUT).map(([id, t, ps]) => [id, t, ps.filter(p => t + p[0] < CUT - .6)]).concat([['end', 37.6, []]]);
export const STAMPS = { robbed: ['PRO', 'Waking Up'], blanket: ['PRO', 'Waking Up'], snooze: ['CON', 'Waking Up'], fridge1: ['PRO', 'Meal Planning'], fridge2: ['CON', 'Meal Planning'], read: ['PRO', 'Sleeping'], dark: ['CON', 'Sleeping'] };
export const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; return i; };
