// The Table: the few signs. Back, Forward, New page at the front, Search at the top, and three on every page.
const sign = (id, icon, name) => { const b = $id(id); b.innerHTML = strokeIcon(ICON[icon]) + `<span>${name}</span>`; return b; };
sign('back', 'back', 'Back').onclick = back; sign('fwd', 'fwd', 'Forward').onclick = forward;
let made = 0;
sign('new', 'plus', 'New page').onclick = () => {
  const s = S.cloth || (S.open[0] && subject(S.top && S.open.includes(S.top) ? S.top : S.open[0])) || 'notes', id = s + 'n' + ++made;
  change({ pages: { ...S.pages, [id]: { id, subject: s, pic: null, shape: 2, name: 'New', title: '', text: '', ink: [] } }, open: S.cloth || !S.open.length ? [id] : [S.open[0], id].slice(-2), cloth: null, full: false, top: id });
};

stage.addEventListener('click', e => {
  const b = e.target.closest('.signs button'); if (!b) return; const id = b.closest('.pg').dataset.id; if (!S.open.includes(id)) return;
  if (b.classList.contains('shut')) return putAway(id);
  if (b.classList.contains('more')) return menu(id, b);
  if (S.full && S.open[0] === id) change({ full: false }); else change({ full: true, open: [id, ...S.open.filter(i => i !== id)], top: id });
});

// three dots: a slip of paper with four lines
const list = $id('menu'); let menuOf = null;
function menu(id, b) {
  if (menuOf === id && list.matches('.on')) return closeMenu();
  const g = page(id), s = SUBJECTS.find(q => q.id === g.subject).name, items = [
    [fingerInk ? 'Write with the pencil only' : 'Write with a finger too', () => { fingerInk = !fingerInk; document.body.classList.toggle('finger', fingerInk); }],
    ['Lay it on the cord', () => { if (S.cord.length < 5) change({ open: S.open.filter(i => i !== id), cord: [...S.cord, id], full: false }); }],
    [`Put it back into ${s}`, () => change({ open: S.open.filter(i => i !== id), loose: without(S.loose, id), full: false })],
    ['Throw it away', () => { change({ open: S.open.filter(i => i !== id), loose: without(S.loose, id), pages: without(S.pages, id), full: false }); say('Thrown away. Back brings it home.'); }]];
  list.replaceChildren(...items.map(([t, f]) => { const q = make('button'); q.textContent = t; q.setAttribute('role', 'menuitem'); q.onclick = () => { closeMenu(); f(); }; return q; }));
  const r = b.getBoundingClientRect(), w = 236, x = Math.max(10, Math.min(innerWidth - w - 10, r.right - w + 14)); list.style.left = x + 'px';
  const h = 4 * 46 + 16, y = r.bottom + 6 + h > innerHeight - 8 ? Math.max(8, r.top - h - 6) : r.bottom + 6; list.style.top = y + 'px'; list.classList.add('on'); menuOf = id; list.firstChild.focus({ preventScroll: true });
}
function closeMenu() { list.classList.remove('on'); menuOf = null; }
document.addEventListener('pointerdown', e => { if (menuOf && !list.contains(e.target) && !e.target.closest('.more')) closeMenu(); });

let hush; function say(t) { const e = $id('say'); e.textContent = t; e.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => e.classList.remove('on'), 3200); }

// search: write a word, press a line
const slip = $id('slip'), word = $id('word'), found = $id('found');
sign('find', 'find', 'Search').onclick = () => { slip.classList.remove('off'); slip.showModal(); word.value = ''; look(); word.focus(); };
const closeSlip = () => { if (!slip.open || slip.classList.contains('off')) return; slip.classList.add('off'); for (const s in stand) stand[s].el.classList.remove('near'); setTimeout(() => { slip.close(); slip.classList.remove('off'); }, still.matches ? 0 : 190); };
$id('unfind').innerHTML = strokeIcon(ICON.x, 1.8); $id('unfind').onclick = closeSlip; slip.addEventListener('cancel', e => { e.preventDefault(); closeSlip(); }); slip.addEventListener('pointerdown', e => { if (e.target === slip) closeSlip(); });
function look() {
  const q = word.value.trim().toLowerCase(), all = Object.values(S.pages), hit = q ? all.filter(g => (g.title + ' ' + g.text + ' ' + g.name + ' ' + g.subject).toLowerCase().includes(q)) : S.open.concat(Object.keys(S.loose)).filter((v, i, a) => a.indexOf(v) === i && page(v)).map(page);
  const top = q ? hit.sort((a, b) => b.title.toLowerCase().includes(q) - a.title.toLowerCase().includes(q)) : hit;
  found.replaceChildren(...top.slice(0, 6).map(g => { const b = make('button', 's-' + g.subject), s = SUBJECTS.find(z => z.id === g.subject).name; b.append(make('i'), Object.assign(make('b'), { textContent: g.title || 'New page' }), Object.assign(make('span'), { textContent: s })); b.onclick = () => { closeSlip(); if (!S.open.includes(g.id)) open2(g.id); }; return b; }));
  $id('none').textContent = q && !hit.length ? 'Nothing found. Try another word.' : q ? '' : 'Lying on the table';
  for (const s in stand) stand[s].el.classList.toggle('near', !!q && hit.some(g => g.subject === s));
}
const open2 = id => { const c = { cord: S.cord.filter(i => i !== id), tied: S.tied.filter(b => !b.ids.includes(id)) }; if (c.cord.length !== S.cord.length || c.tied.length !== S.tied.length) S = { ...S, ...c }; open(id); };
word.addEventListener('input', look); slip.addEventListener('submit', e => { e.preventDefault(); const b = found.querySelector('button'); if (b) b.click(); });

addEventListener('keydown', e => {
  if (e.target.closest('[contenteditable], input')) return;
  if (e.key === 'Escape') { if (menuOf) closeMenu(); else if (S.full) change({ full: false }); else if (S.cloth) change({ cloth: null }); else if (S.open.length) putAway(S.open[S.open.length - 1]); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? forward() : back(); }
});
let turn, wide0 = innerWidth;
addEventListener('resize', () => { if (innerWidth === wide0 && document.activeElement && document.activeElement.closest('[contenteditable], input')) return; clearTimeout(turn); turn = setTimeout(() => { wide0 = innerWidth; closeMenu(); fit(); }, 60); });
// a new version of the page keeps what was written
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S, row }));
if (hot && hot.ready) hot.ready(d => { if (d && d.S && d.S.pages && !past.length) { S = d.S; row = d.row ?? row; made = Object.keys(S.pages).length; fit(); } });
fit();
document.documentElement.classList.add('ready');
// the pictures of the other subjects are fetched and unpacked before they are pressed, so nothing opens empty or late
const kept = [], fetchAll = async () => { for (const s of SUBJECTS) for (const n of [`cl-${V.L.name}-${s.id}`, ...[0, 1, 2, 3, 4].map(j => `sm-${s.id}-${j}`), `v-${s.id}`]) { const i = new Image(); i.src = `table/${n}.webp`; kept.push(i); try { await i.decode(); } catch { } } };
addEventListener('load', () => setTimeout(fetchAll, 200));
