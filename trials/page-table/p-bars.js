// The two bars: what the fixed one opens (list, back and next, search, settings), and the start of everything.
const quietly = f => { Path.off = true; f(); Path.off = false; };
// Back and Next, like in a browser: every place you went to, in order
const Path = {
  list: [{ f: null, p: null }], at: 0, off: false,
  now() { return { f: focus, p: Page.open && Page.going > 0 ? [Page.open.pid, Page.open.cid] : null }; },
  note() { if (this.off) return; const n = this.now(), o = this.list[this.at]; if (JSON.stringify(n) === JSON.stringify(o)) return bar(); this.list.splice(this.at + 1, 1e9, n); this.at++; if (this.list.length > 80) { this.list.shift(); this.at--; } bar(); },
  stay() { const o = this.list[this.at]; if (!o.p) o.f = focus; },        // the hand moved the table: the same place, seen differently
  step(d) {
    if (d < 0 && !this.at) { if (Page.open) Page.close(); return look(null); }
    const t = this.list[this.at + d]; if (!t) return; this.at += d;
    quietly(() => { if (t.p && PAGES[t.p[0]] && by(t.p[1])?.list.includes(t.p[0])) Page.show(...t.p); else { if (Page.open) Page.close(); if (t.f && !by(t.f)) t.f = null; if (t.f && !by(t.f).open) toggle(t.f, true); else if (t.f !== focus || !t.f) look(t.f); } }); bar();
  }
};
const side = $('#side'), menu = $('#menu');
function closePanels(but) { if (but !== side && !side.hidden) { side.hidden = true; $('#list').setAttribute('aria-expanded', false); } if (but !== menu) { menu.hidden = true; $('#gear').setAttribute('aria-expanded', false); } if (but !== Search) Search.hide(); }
const el = (tag, cls, text, go) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (go) e.onclick = go; return e; };

// one search for pages, words and tools; the same field also picks the page a link leads to
const Search = {
  pick: null,
  show(pick) { closePanels(Search); this.pick = pick || null; const i = $('#find input'); $('#find').hidden = false; i.value = ''; i.placeholder = pick ? 'Link to which page?' : 'Pages, words, tools'; this.fill(); i.focus({ preventScroll: true }); },
  hide() { if ($('#find').hidden) return; $('#find').hidden = true; $('#find input').blur(); this.pick = null; },
  commands() { return [['New page', () => newPage(focus || 'now')], ['New subject', () => { if (Page.open) Page.close(); newSubject(); }], ['Roll all up', () => { if (Page.open) Page.close(); look(null); rollAll(); }], ['Open all', () => { if (Page.open) Page.close(); look(null); openAll(); }], ['Size', () => { if (Page.open) Page.close(); sizing = true; marked = focus ? null : tabs[tabs.length - 1]; bar(); tableTools(); }], ['List of all pages', () => List.show()], ['The whole table', () => { if (Page.open) Page.close(); look(null); Path.note(); }], ['Light', () => Settings.look('light')], ['Dark', () => Settings.look('dark')], ['Settings', () => Settings.show()]]; },
  fill() {
    const q = $('#find input').value.trim().toLowerCase(), ul = $('#find ul'), out = [], pick = this.pick; ul.textContent = '';
    if (q || pick) {
      for (const s of subjects) {
        if (!pick && s.name.toLowerCase().includes(q)) out.push([0, s.name, 'subject', () => { if (Page.open) Page.close(); s.open ? look(s.id) : toggle(s.id, true); Path.note(); }]);
        if (s.id !== 'now') for (const id of s.list) { const p = PAGES[id], n = p.name.toLowerCase(), hit = n.startsWith(q) ? 0 : n.includes(q) ? 1 : !pick && p.texts.some(t => plain(t.t).toLowerCase().includes(q)) ? 3 : -1; if (p.name && hit >= 0 && !(pick && Page.open?.pid === id)) out.push([hit, p.name, s.name, () => pick ? pick(p) : Page.show(id, s.id)]); }
      }
      if (!pick) for (const [n, go] of this.commands()) if (n.toLowerCase().includes(q)) out.push([2, n, 'tool', go]);
    }
    out.sort((a, b) => a[0] - b[0]);
    for (const [, a, b, go] of out.slice(0, 40)) { const li = el('li'), e = el('button', '', '', () => { this.hide(); go(); }); e.append(el('b', '', a), el('span', '', b)); li.append(e); ul.append(li); }
    if (q && !out.length) ul.append(el('li', '', 'Nothing found'));
  }
};
const List = {
  show() {
    closePanels(side); side.textContent = ''; const on = Page.open ? Page.open.pid : null;
    for (const s of subjects) { if (s.id === 'now') continue; side.append(el('button', 's' + (focus === s.id ? ' on' : ''), s.name, () => { closePanels(); if (Page.open) Page.close(); s.open ? look(s.id) : toggle(s.id, true); Path.note(); })); const ul = el('ul'); for (const id of s.list) { const li = el('li'); li.append(el('button', id === on ? 'on' : '', PAGES[id].name || 'New page', () => { closePanels(); Page.show(id, s.id); })); ul.append(li); } side.append(ul); }
    side.hidden = false; $('#list').setAttribute('aria-expanded', true);
  }
};
const Settings = {
  mode: 'auto', finger: true,
  look(m) { this.mode = m; if (m === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = m; readColours(); wake(); },
  show() {
    closePanels(menu); menu.textContent = ''; const b = (t, on, go) => { const e = el('button', '', t, () => { go(); this.show(); }); e.setAttribute('aria-pressed', on); menu.append(e); };
    menu.append(el('p', '', 'Look')); for (const [m, t] of [['auto', 'Like my device'], ['light', 'Light'], ['dark', 'Dark']]) b(t, this.mode === m, () => this.look(m));
    menu.append(el('p', '', 'Writing')); b('A finger draws too', this.finger, () => { this.finger = !this.finger; });
    menu.hidden = false; $('#gear').setAttribute('aria-expanded', true);
  }
};
// the home of every new thing on a page: a later feature gets a line here and the bars stay as they are
const ADD = [['link', 'Link to a page', () => Page.addLink()], ['picture', 'Picture', () => $('#file').click()], ['sticky', 'Sticky note', () => Page.addSticky()]];
function addMenu() { if (!menu.hidden && menu.kind === 'add') return closePanels(); closePanels(menu); menu.kind = 'add'; menu.textContent = ''; for (const [i, t, go] of ADD) { const e = el('button', '', '', () => { closePanels(); go(); }); e.innerHTML = svg(ICON[i]); e.append(t); menu.append(e); } menu.hidden = false; }
$('#file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1200 / im.width), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); Page.addPicture(c.toDataURL('image/jpeg', .85), c.height / c.width); }; im.src = r.result; }; r.readAsDataURL(f); };

for (const [id, i] of [['list', 'list'], ['back', 'back'], ['next', 'next'], ['search', 'search'], ['gear', 'gear']]) $('#' + id).innerHTML = svg(ICON[i]);
$('#list').onclick = () => side.hidden ? List.show() : closePanels(); $('#gear').onclick = () => menu.hidden || menu.kind !== 'gear' ? (menu.kind = 'gear', Settings.show()) : closePanels(); $('#search').onclick = () => $('#find').hidden ? Search.show() : Search.hide();
$('#back').onclick = () => { closePanels(); Move.first(() => Path.step(-1)); }; $('#next').onclick = () => { closePanels(); Move.first(() => Path.step(1)); };
$('#find input').oninput = () => Search.fill(); view.addEventListener('pointerdown', () => closePanels(), true); pageEl.addEventListener('pointerdown', () => closePanels(), true);
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#find').hidden || !side.hidden || !menu.hidden) return closePanels(); if (Page.open && Page.typing()) { document.activeElement.blur(); return Page.tidy(); } if (Page.open || !atHome()) $('#back').click(); return; }
  if (e.key === 'Enter' && document.activeElement === $('#find input')) return $('#find li button')?.click();
  const typing = ['TEXTAREA', 'INPUT'].includes(document.activeElement?.tagName);
  if (!typing && e.key === 'Delete' && Page.open && Page.chosen) return Page.remove();
  if (!(e.ctrlKey || e.metaKey)) return;
  if (e.key === 'z' && !typing) { e.preventDefault(); Page.open ? Page.undo() : undo(); }
  if (e.key === 'f' || e.key === 'k' || e.key === 'p') { e.preventDefault(); Search.show(); }
  if (['+', '=', '-', '0'].includes(e.key)) { e.preventDefault(); const d = e.key === '-' ? -.3 : .3; if (Page.open) { Page.zoomTo(e.key === '0' ? Math.log(Page.fit().s) : Page.v.tl + d, VW / 2, VH / 2); Page.bounds(); } else if (e.key === '0') look(null); else { cam.tl = clamp(cam.tl + d, ...limits()); where(); } wake(); }
});
function resized() { measure(); if (Page.open) { const f = Page.fit(); Object.assign(Page.v, { tx: f.x, ty: Math.min(f.y, Page.v.ty), tl: Math.log(f.s) }); Page.grow(); Page.bounds(); } wake(); }
let vw0 = innerWidth; addEventListener('resize', () => { if (Page.open && Page.typing() && innerWidth === vw0) return; vw0 = innerWidth; resized(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColours(); wake(); }); new MutationObserver(() => { readColours(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const newLetters = () => { for (const k in fell) delete fell[k]; wraps.clear(); for (const f of leaves.values()) f.sig = ''; arrange(); };
readColours(); measure(); bar(); document.fonts.ready.then(() => { newLetters(); measure(); }); for (const f of ['20px Fell', '20px Garamond']) document.fonts.load(f).then(newLetters);
