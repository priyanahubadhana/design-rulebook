// The Table: its seven subjects and their pages. All texts are examples.
// tint: the silk edge of an open page. band: the paper band of the standing scroll, in its own picture's pixels.
const SUBJECTS = [
  { id: 'notes', name: 'Notes', band: [[78, 347], [140, 339], [203, 315]] },
  { id: 'books', name: 'Books', band: [[60, 314], [124, 311], [187, 295]] },
  { id: 'nature', name: 'Nature', band: [[59, 306], [122, 304], [183, 290]] },
  { id: 'science', name: 'Science', band: [[41, 290], [101, 299], [159, 298]] },
  { id: 'ideas', name: 'Ideas', band: [[52, 283], [114, 295], [176, 299]] },
  { id: 'history', name: 'History', band: [[45, 284], [108, 301], [173, 306]] },
  { id: 'doubts', name: 'Doubts', band: [[53, 314], [117, 329], [182, 330]] }
];
// [short name on the band, title on the page, text]. The order is the place on the cloth, 0 to 4, and the painting on the scroll.
const TEXTS = {
  notes: [['Rain', 'Rain on the roofs', 'It rained the whole evening. I read with the window open and wrote down three lines.'],
    ['Walk', 'A quiet walk', 'Twenty minutes, no phone. The best thoughts came on the way back.'],
    ['Letter', 'Letter to a friend', 'Tell her about the crane, the cold morning, and the book she lent me.'],
    ['Snow', 'First snow', 'Everything becomes slower. The bridge was white before anyone crossed it.'],
    ['Tea', 'Tea and a plan', 'Kettle on. One page only. What must be done today, and what may wait?']],
  books: [['Library', 'Books to read next', 'One thick book, one thin one. Start with the thin one and finish it.'],
    ['Boat', 'The paper boat', 'A story in which small things carry heavy ones. Read chapter four again.'],
    ['Fox', 'The fox and the plum tree', 'It waits until the fruit falls. Patience looks like doing nothing.'],
    ['Lantern', 'The lantern bridge', 'Two towns, one bridge. Each side lights half of it, so they meet in the middle.'],
    ['Gate', 'The garden gate', 'The first page is a gate. If it opens softly, I stay.']],
  nature: [['Weather', 'Reading the weather', 'High thin clouds, then lower ones: rain within a day. Swallows fly low before it.'],
    ['Habitats', 'Where they live', 'Every place has an edge, and most of the life is found along it.'],
    ['Water', 'How water travels', 'Rain, river, sea, cloud. The same water for billions of years.'],
    ['Trees', 'Pine trees', 'Needles stay green because their wax keeps the water in, even in frost.'],
    ['Birds', 'Birds in the reeds', 'The heron stands still until the water forgets it. Then one quick step.']],
  science: [['Moon', 'Moon and tides', 'The moon pulls the sea, so the water rises twice a day.'],
    ['Comet', 'Comets', 'Dusty ice from far away. The tail always points away from the sun.'],
    ['Whale', 'How whales talk', 'Low songs travel for hundreds of kilometres, because water carries sound so well.'],
    ['Frost', 'Why snow has six arms', 'Water freezes in a pattern of six. Each arm grows in the same weather.'],
    ['Light', 'Thunder and light', 'Count the seconds after the flash. Three seconds are one kilometre.']],
  ideas: [['Maple', 'One leaf a day', 'Press one leaf a day and write one line under it. A year in leaves.'],
    ['Bridge', 'A bridge between notes', 'Lay two pages side by side and ask what they have in common.'],
    ['Geese', 'Fly in a line', 'The one in front works most, so they take turns. Try it in our group.'],
    ['Kite', 'Learn by letting go', 'A kite needs the string and the wind. So does a good plan.'],
    ['Wishes', 'Wishes for spring', 'A table by the window. Fewer things on it. More evenings like this.']],
  history: [['Harbour', 'The old harbour', 'Salt, silk and stories came in on the same ships. Stories stayed longest.'],
    ['Silk', 'The silk road', 'Not one road but many, and few people walked all of it.'],
    ['Wall', 'The long wall', 'Built, broken, built again. Most of it is younger than people think.'],
    ['River', 'Towns by the river', 'First a crossing, then a market, then a town. Look at the old maps.'],
    ['Bell', 'The temple bell', 'It told the hours before anyone here owned a clock.']],
  doubts: [['Fog', 'Fog', 'I do not see the end yet. That is not the same as having no way.'],
    ['Paths', 'Two paths', 'Both are good. Which one would I miss if it were closed?'],
    ['Window', 'The lit window', 'Why am I still awake? Write it down and leave it on the table.'],
    ['Thunder', 'Far thunder', 'It may pass by. What can I do today if it does not?'],
    ['Drift', 'The empty boat', 'Who is steering this week? Ask again on Sunday.']]
};
const FIRST = {};
for (const s of SUBJECTS) TEXTS[s.id].forEach(([name, title, text], j) => FIRST[s.id + j] = { id: s.id + j, subject: s.id, pic: j, name, title, text, ink: [] });

// the bands of the five small scrolls, in pixels of the wide painting
const BANDS = [[[568, 1156], [652, 1163], [716, 1217]], [[819, 1188], [912, 1187], [982, 1238]], [[1085, 1219], [1173, 1194], [1262, 1213]], [[1366, 1239], [1440, 1189], [1528, 1189]], [[1637, 1226], [1700, 1167], [1776, 1148]]];
if (typeof module !== 'undefined') module.exports = { SUBJECTS, FIRST };
