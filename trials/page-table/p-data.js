// The Table, plain version: subjects and pages. All texts are examples.
// place: where a subject lies on the table. It opens there, and nothing else moves.
const SUBJECTS = [
  { id: 'now', name: 'My pages now', tab: 'Now', place: 'middle', open: true },
  { id: 'history', name: 'History', place: 'top', open: true },
  { id: 'maths', name: 'Maths', place: 'right', open: true },
  { id: 'ideas', name: 'Ideas', place: 'left' },
  { id: 'books', name: 'Books', place: 'lowleft' },
  { id: 'physics', name: 'Physics', place: 'lowright' }
];
const TEXTS = {
  history: { Rome: 'The Colosseum opened in the year 80.\nAbout 50 000 people could sit inside.\n[[Kyoto]] was founded in 794.', Kyoto: 'The capital of Japan for more than a thousand years.', Ships: 'Salt, ==silk== and [[Tea]] came in on the same ships.', Tea: 'First a medicine, then a drink for every day. It came by sea, see [[Ships]].' },
  maths: { Circle: 'The way around is [[Pi]] times the way across.', Sets: 'A set is a group. Each thing is in it or not in it.', Primes: '2, 3, 5, 7, 11, 13, 17, 19, 23\nThey never end.', Pi: '3.14159265\nThe digits never repeat.\nSee also: [[Circle]]' },
  physics: { Light: 'About 300 000 km in one second.', Atoms: 'Almost all of an atom is empty space.', Heat: 'Heat goes from warm to cold.', Sound: 'Sound is made of [[Waves]] and needs something to travel through.', Force: 'Force is mass times acceleration.', Waves: 'The wave travels, the water stays.', Magnets: 'Equal ends push each other away.', Time: 'A fast clock ticks more slowly.', Energy: 'It is never lost, it only changes.', Gravity: 'Everything pulls on everything.', Colour: 'White light holds all colours.', Springs: 'Pull twice as far, twice the force.', Moon: 'The moon pulls the sea, so the water rises twice a day. Why? See [[Gravity]].' },
  ideas: { 'One line a day': 'Write one line each evening.', Bridge: 'Lay two pages side by side. What do they share?', Garden: 'Notes grow if I visit them.', Kite: 'A string and the wind. Both are needed.', Map: 'Draw the subject before reading it.', Quiet: 'One hour without the phone.', Ask: 'Why does the [[Moon]] look bigger near the ground?' },
  books: { 'To read': 'One thick book, one thin one.\nStart with the thin one.', Quotes: 'Only lines I would say aloud.', Poems: 'Read slowly, then once more.', Letters: 'People write differently to friends.', Travel: 'Go there first on paper.', Myths: 'Old answers to big questions.', Tales: 'Small things carry heavy ones.', Lives: 'How did they spend a normal day?', Sea: 'Long books for long evenings.', Cooking: 'Read, cook, write down what changed.', Plays: 'Read with different voices.', Short: 'Finished in one evening.', Again: 'Books worth a second time.', Lent: 'Who has which book?', Art: 'Look longer than you read.', Nature: 'Take it outside.', Words: 'New words, one line each.', Wishes: 'For my birthday.', Half: 'Stopped in the middle. Why?', Done: 'What stayed with me?' }
};
const NOW = ['Rome', 'Light', 'Circle', 'Tea', 'Atoms', 'To read', 'Primes', 'Moon', 'Ask'];

const arc = (x, y, rx, ry, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; });
const DRAWN = {
  Rome: [[[70, 470], [70, 260], [330, 256], [332, 470], [70, 470]], [[70, 364], [331, 362]], ...[0, 1].flatMap(j => [0, 1, 2, 3].map(i => [[88 + i * 62, 464 - j * 106], ...arc(108 + i * 62, 414 - j * 106, 20, 24, 180, 360, 12), [128 + i * 62, 464 - j * 106]]))],
  Circle: [arc(190, 360, 110, 108, -90, 272, 40), [[80, 361], [300, 359]], [[190, 354], [190, 366]]],
  Pi: [arc(170, 380, 80, 80, 0, 362, 36), [[90, 380], [250, 380]]],
  Moon: [arc(200, 370, 92, 92, 40, 320, 34), arc(248, 370, 78, 84, 58, 302, 30)],
  Tea: [[[90, 300], [104, 390], [150, 420], [220, 420], [262, 390], [276, 300], [90, 300]], arc(282, 344, 34, 32, -80, 100, 14), arc(150, 262, 10, 26, 90, 270, 8), arc(206, 258, 10, 28, -90, 90, 8)],
  Light: [[[60, 420], [200, 350]], [[200, 270], [290, 440], [112, 440], [200, 270]], [[246, 352], [440, 330]], [[250, 362], [440, 372]], [[256, 372], [438, 414]]],
  Atoms: [arc(200, 370, 130, 46, 0, 362, 36), arc(200, 370, 46, 130, 0, 362, 36), arc(200, 370, 12, 12, 0, 362, 14)],
  Ships: [[[70, 390], [110, 440], [290, 440], [330, 390], [70, 390]], [[200, 388], [200, 230], [300, 370], [204, 372]], [[190, 260], [110, 370], [190, 372]]],
  Waves: [arc(110, 360, 40, 30, 180, 360, 12).concat(arc(190, 360, 40, 30, 180, 0, 12), arc(270, 360, 40, 30, 180, 360, 12))]
};
const PAGES = {}, LISTS = { now: [] };
for (const s in TEXTS) LISTS[s] = Object.keys(TEXTS[s]).map(name => {
  const id = s + '-' + name, d = DRAWN[name];
  PAGES[id] = { id, name, home: s, texts: [{ x: 40, y: 116, w: 520, t: TEXTS[s][name] }], ink: (d || []).map(p => ({ tool: 'brush', c: 0, p: p.map(([x, y], i) => [x + 1.6 * Math.sin(i * 7.1 + x), y + 1.6 * Math.cos(i * 5.3 + y) + 30, .5]) })) };
  if (NOW.includes(name)) LISTS.now[NOW.indexOf(name)] = id;
  return id;
});
// what is kept with a page, and pages that belong together across subjects; all examples
PAGES['history-Ships'].texts.push({ x: 40, y: 500, w: 520, t: '# The harbour\nThe ships came in with the tide, mostly at night.\n* One ship carried three goods.' }, { x: 40, y: 640, w: 520, t: '# What they carried\n- Salt from the coast\n- Silk from far away\n- Tea, still a medicine then' });
PAGES['history-Ships'].res = [{ kind: 'book', name: 'A history of silk', note: 'p. 112' }, { kind: 'web', name: 'Map of the winds' }, { kind: 'file', name: 'Ship list, 1690' }]; PAGES['history-Tea'].res = [{ kind: 'book', name: 'The way of tea', note: 'p. 20' }];
for (const id of ['history-Ships', 'maths-Pi']) PAGES[id].mark = true; for (const id of ['history-Kyoto', 'maths-Primes', 'physics-Heat']) PAGES[id].again = true;
const PROJECTS = [{ name: 'Talk on the silk road', list: ['history-Ships', 'history-Tea', 'history-Kyoto'] }];
