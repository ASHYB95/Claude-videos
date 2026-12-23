// story.js: the one timeline. 120 BPM, one beat = 0.5 s = 12 frames. Everything (picture, voice, captions, score) reads this.
export const BEAT = .5;
export const SHOTS = [ // start, id, storyboard time, framing, note
  [0, 'window', 1.6, 'Full, slow push', 'His noble pose. She taps her foot.'],
  [3.5, 'profile', 5.4, 'Close-up', 'The pencil he is nibbling looks at us.'],
  [7, 'title', 9.6, 'Full, locked', 'Door shuts. He celebrates. The furniture exchanges looks.'],
  [11, 'blanket', 12.9, 'From above', 'One man, whole bed.'],
  [14, 'snooze', 15.55, 'Insert, punch-ins', 'The clock is flattened again and again. Day, night, day.'],
  [17.5, 'fridge1', 19.6, 'Full, locked', 'A feast. The fridge beams.'],
  [21, 'fridge2', 23.4, 'Same shot', 'One lemon. The fridge is asleep. He is a puddle.'],
  [25, 'shower', 26.4, 'Medium', 'Singing. Three hairs dancing.'],
  [27.5, 'drain', 29.2, 'Macro, from above', 'A hair waves goodbye. The soap takes off its hat.'],
  [30.5, 'read', 32.2, 'Medium', 'The lamp reads over his shoulder.'],
  [33.5, 'dark', 40.6, 'Same shot, very long', 'Lamp off. "Goodnight." Silence. Then somebody answers.'],
  [41.5, 'terror', 43.0, 'Extreme close-up', 'Snap zoom.'],
  [44.5, 'return', 50.3, 'Medium-full', 'She is back. The furniture agrees with her. He raises a hopeful hand.'],
  [52, 'stare', 52.7, 'Extreme close-up', 'The band stops. Nobody blinks.'],
  [53.5, 'porch', 55.8, 'Full, iris out', 'Outside in his blanket. The suitcase waves.'],
];
export const DUR = 58;
export const LINES = [ // id, start, caption (null = no caption)
  ['l01', 0.3, "My wife says I wouldn't last a week alone."],
  ['l02', 3.7, 'Nonsense. I am a lone, enigmatic figure.'],
  ['l03', 7.2, 'So when she left, I ran an experiment.'],
  ['l04', 11.2, 'The whole blanket is mine.'],
  ['l05', 14.2, 'So is the snooze button.'],
  ['l06', 17.7, 'Every day, I can decide what to eat.'],
  ['l07', 21.2, 'Every day, I have to decide what to eat.'],
  ['l08', 25.2, 'The shower is all mine.'],
  ['l09', 27.7, 'So is all the hair.'],
  ['l10', 30.7, 'I can read as late as I like.'],
  ['l11', 33.7, 'When I say goodnight, no one answers.'],
  ['l11b', 37.5, '“Goodnight.”'],
  ['l12', 40.0, '“Goodnight.”'],
  ['l13', 41.7, 'It is much worse when someone does.'],
  ['l14', 44.6, 'My wife said this proved her point.'],
  ['l15a', 46.85, 'But good science must be repeated.'],
  ['l15b', 49.35, 'So I asked when she was leaving again.'],
  ['l16', 53.8, 'And thus I perished, in the pursuit of science.'],
];
export const STAMPS = { blanket: ['PRO', 'Day 1'], snooze: ['CON', 'Day 1'], fridge1: ['PRO', 'Day 2'], fridge2: ['CON', 'Day 4'], shower: ['PRO', 'Day 5'], drain: ['CON', 'Day 5'], read: ['PRO', 'Day 6'], dark: ['CON', 'Day 6'] };
export const shotAt = t => { let i = 0; while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++; return i; };
