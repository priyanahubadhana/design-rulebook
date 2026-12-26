// The frame around the table: the icons at the left (at the bottom on a phone), the side panel they open, the context menu of a page or an
// open scroll (Outline, Resources, Highlights), the second row while text is written, and small menus.
const side = $('#side'), context = $('#context'), menu = $('#menu'), col = $('#col'), own = $('#own'), narrow = () => innerWidth < 700, pageEl = $('#page');
const el = (tag, cls, text, go) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (go) e.onclick = go; return e; };
const leave = f => () => { if (Page.open) Page.close(); f(); Path.note(); };
const homeOf = p => by(p.home) || subjects.find(s => s.list.includes(p.id)), openPage = p => { const s = homeOf(p); if (narrow()) Side.hide(); if (s) Page.show(p.id, s.id); }, pages = () => Object.values(PAGES).filter(p => subjects.some(s => s.list.includes(p.id)));
function closePanels(but) { if (narrow()) { if (but !== side) Side.hide(); if (but !== context) Context.hide(); } if (but !== menu) menu.hidden = true; if (but !== Search) Search.hide(); }

// a line in a panel: an icon, words, something small at the right end
function line(icon, text, go, x = {}) { const e = el('div', 'line ' + (x.cls || '')), b = el('button', '', '', go); if (icon) b.innerHTML = svg(ICON[icon]); b.append(el('span', '', text)); if (x.right) b.append(el('small', '', x.right)); if (x.on) b.setAttribute('aria-current', true); e.append(b); if (x.end) { const q = el('button', 'end', '', x.end.go); q.innerHTML = svg(ICON[x.end.icon]); q.setAttribute('aria-label', x.end.name); if (x.end.turn) q.classList.add('turn'); e.append(q); } return e; }
const group = t => el('p', 'group', t), empty = t => el('p', 'empty', t);
function ask(box, label, done) { const i = el('input', 'ask'); i.placeholder = label; i.setAttribute('aria-label', label); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && i.value.trim()) done(i.value.trim()); if (e.key === 'Escape') i.blur(); }; box.append(i); i.focus({ preventScroll: true }); return i; }
function heads(box, names, on, go) { const d = el('div', 'heads'); for (const [icon, n] of names) { const b = el('button', '', '', () => go(n)); b.innerHTML = svg(ICON[icon]); b.append(el('small', '', n)); b.setAttribute('aria-pressed', n === on); d.append(b); } box.append(d); const s = el('div', 'inside'); box.append(s); return s; }

const Side = {
  what: null, way: 'Folder', wide: new Set(['history', 'maths']),
  names: { library: 'Library', notebook: 'Notebook', review: 'Review', projects: 'Projects', inbox: 'Inbox' },
  show(what) { closePanels(side); if (!side.hidden && this.what === what && this.way === 'Folder') return this.hide(); this.what = what; this.way = 'Folder'; const was = side.hidden; side.hidden = false; this.fill(); if (was) Page.refit(); Frame.sync(); },
  hide() { if (side.hidden) return; side.hidden = true; Page.refit(); Frame.sync(); },
  fill() {
    if (side.hidden) return; const at = side.querySelector('.inside')?.scrollTop || 0; side.textContent = '';
    const box = heads(side, [['folder', 'Folder'], ['search', 'Search'], ['mark', 'Bookmark']], this.way, n => { this.way = n; this.fill(); });
    if (this.way === 'Search') { const i = el('input', 'ask'), ul = el('ul'); i.placeholder = 'Pages, words, tools'; i.setAttribute('aria-label', 'Search'); i.oninput = () => Search.fill(i.value, ul); box.append(i, ul); i.focus({ preventScroll: true }); return; }
    if (this.way === 'Bookmark') { box.append(el('h2', '', 'Bookmarks')); const l = pages().filter(p => p.mark); l.forEach(p => box.append(line('mark', p.name || 'New page', () => openPage(p), { right: homeOf(p).name }))); if (!l.length) box.append(empty('Nothing yet. On a page press the three dots, then Bookmark.')); return; }
    box.append(el('h2', '', this.names[this.what])); this[this.what](box); box.scrollTop = at;
    if (narrow()) { const f = el('div', 'foot'); for (const b of FOOT) f.append(iconButton(b)); side.append(f); }
  },
  notebook(box) {
    const on = Page.open?.pid; for (const s of subjects) {
      if (s.id === 'now') continue; const wide = this.wide.has(s.id);
      box.append(line('folder', s.name, leave(() => { if (narrow()) this.hide(); s.open ? look(s.id) : toggle(s.id, true); }), { right: String(s.list.length), on: !on && focus === s.id, end: { icon: 'under', name: (wide ? 'Fold ' : 'Show pages of ') + s.name, turn: !wide, go: () => { wide ? this.wide.delete(s.id) : this.wide.add(s.id); this.fill(); } } }));
      if (wide) for (const id of s.list) box.append(line('', PAGES[id].name || 'New page', () => openPage(PAGES[id]), { cls: 'sub', on: id === on }));
    }
    const b = el('button', 'add', 'New page', () => { newPage(Page.open?.cid || focus || 'now'); }); b.insertAdjacentHTML('afterbegin', svg(ICON.plus)); box.append(b);
  },
  library(box) { let any = false; for (const [kind, icon, name] of KINDS) { const l = pages().flatMap(p => (p.res || []).filter(r => r.kind === kind).map(r => [r, p])); if (!l.length) continue; any = true; box.append(group(name)); l.forEach(([r, p]) => box.append(line(icon, r.name, () => { openPage(p); Context.show('Resources'); }, { right: p.name }))); } if (!any) box.append(empty('Books, links and files of all your pages come together here.')); },
  review(box) { const l = pages().filter(p => p.again); if (l.length) box.append(group('For today')); l.forEach(p => box.append(line('notebook', p.name || 'New page', () => openPage(p), { right: homeOf(p).name, end: { icon: 'check', name: 'Done with ' + p.name, go: () => { p.again = false; this.fill(); Frame.sync(); } } }))); if (!l.length) box.append(empty('Nothing for today. On a page press the three dots, then Repeat.')); },
  projects(box) {
    for (const q of PROJECTS) { box.append(line('projects', q.name, () => { q.shut = !q.shut; this.fill(); }, { right: String(q.list.length) })); if (!q.shut) for (const id of q.list) if (PAGES[id]) box.append(line('', PAGES[id].name || 'New page', () => openPage(PAGES[id]), { cls: 'sub', on: id === Page.open?.pid, right: homeOf(PAGES[id])?.name })); }
    const b = el('button', 'add', 'New project', () => { b.remove(); ask(box, 'Name of the project', v => { PROJECTS.push({ name: v, list: Page.open ? [Page.open.pid] : [] }); this.fill(); }); }); b.insertAdjacentHTML('afterbegin', svg(ICON.plus)); box.append(b);
  },
  inbox(box) { const l = pages().filter(p => !p.home && !p.fresh); l.forEach(p => box.append(line('page', p.name || 'New page', () => openPage(p)))); box.append(empty(l.length ? 'Pull a page into a subject and it leaves the inbox.' : 'Nothing here. A new page without a subject waits here.')); }
};

// What belongs to the page, or to the open scroll: only there, never on the whole table
const KINDS = [['book', 'book', 'Books'], ['web', 'link', 'Links'], ['file', 'file', 'Files']];
const Context = {
  part: 'Outline',
  owner() { return Page.open ? Page.open.page : focus ? by(focus) : null; },
  show(part) { closePanels(context); const was = context.hidden; this.part = part; context.hidden = false; this.fill(); if (was) Page.refit(); Frame.sync(); },
  hide() { if (context.hidden) return; context.hidden = true; Page.refit(); Frame.sync(); },
  fill() {
    if (context.hidden) return; const o = this.owner(); if (!o) return this.hide(); if (context.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return; const at = context.querySelector('.inside')?.scrollTop || 0; context.textContent = '';
    const box = heads(context, [['outline', 'Outline'], ['resources', 'Resources'], ['star', 'Highlights']], this.part, n => this.show(n)), of = Page.open ? [o] : o.list.map(id => PAGES[id]); box.append(el('h2', '', o.name || 'New page')); this[this.part](box, of, o); box.scrollTop = at;
  },
  Outline(box, of, o) {
    if (!Page.open) { of.forEach(p => { box.append(line('', p.name || 'New page', () => openPage(p))); for (const [t] of parts(p).filter(q => q[2] === 'head')) box.append(line('', t, () => openPage(p), { cls: 'sub' })); }); return; }
    const l = parts(o), any = l.some(q => q[2] === 'head'); if (!l.length) box.append(empty('Nothing on this page yet.')); for (const [t, y, kind] of l) box.append(line(kind === 'draw' ? 'brush' : kind === 'pic' ? 'picture' : kind === 'sticky' ? 'sticky' : '', t, () => { Page.goTo(y); if (narrow()) this.hide(); }, { cls: any && kind !== 'head' ? 'sub' : '' }));
  },
  Resources(box, of, o) {
    const many = !Page.open, right = p => many ? { right: p === o ? '' : p.name } : {}, all = [...of.map(p => [p, p.res || []]), ...(many ? [[o, o.res || []]] : [])]; let any = false; const put = (name, l) => { if (l.length) { any = true; box.append(group(name), ...l); } };
    put('Pictures', of.flatMap(p => p.texts.filter(t => t.img).map((t, i) => line('picture', 'Picture ' + (i + 1), () => { if (many) openPage(p); else Page.goTo(t.y); }, right(p))))); put('Pages', of.flatMap(p => [...new Set(p.texts.flatMap(t => [...(t.t || '').matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1])))].map(n => line('notebook', n, () => { const q = pages().find(q => q.name === n); if (q) openPage(q); }, right(p)))));
    for (const [kind, icon, name] of KINDS) put(name, all.flatMap(([p, l]) => l.filter(r => r.kind === kind).map(r => { const e = line(icon, r.name, () => { if (r.url) open(r.url, '_blank', 'noopener'); }, { right: r.note || right(p).right, end: { icon: 'bin', name: 'Take away ' + r.name, go: () => { p.res.splice(p.res.indexOf(r), 1); this.fill(); Side.fill(); } } }); return e; })));
    if (!any) box.append(empty('Books, links, files and pictures that belong here.'));
    const b = el('button', 'add', 'Add', () => { const d = el('div', 'kinds'), into = r => { (o.res ??= []).push(r); document.activeElement.blur(); this.fill(); Side.fill(); }; b.replaceWith(d);
      for (const [n, go] of [['Book', () => ask(d, 'Name of the book, page', v => { const [name, ...note] = v.split(','); into({ kind: 'book', name, note: note.join(',').trim() }); })], ['Link', () => ask(d, 'Address, like example.org', v => { const url = /^https?:\/\//.test(v) ? v : 'https://' + v; into({ kind: 'web', name: url.replace(/^https?:\/\/(www\.)?/, ''), url }); })], ['File', () => { const i = $('#anyfile'); i.onchange = () => { if (i.files[0]) into({ kind: 'file', name: i.files[0].name }); i.value = ''; }; i.click(); }], ...(many ? [] : [['Picture', () => $('#file').click()]])]) d.append(el('button', '', n, () => { d.textContent = ''; go(); }));
    }); b.insertAdjacentHTML('afterbegin', svg(ICON.plus)); box.append(b);
  },
  Highlights(box, of) {
    const many = !Page.open, go = (p, y) => () => { if (many) openPage(p); else { Page.goTo(y); if (narrow()) this.hide(); } }; let any = false; const put = (name, l) => { if (l.length) { any = true; box.append(group(name), ...l); } }, right = p => many ? { right: p.name } : {};
    put('Marked words', of.flatMap(p => p.texts.flatMap(t => [...(t.t || '').matchAll(/==(.+?)==/g)].map(m => { const e = line('', '', go(p, t.y), right(p)); const s = el('mark', '', plain(m[1])); e.querySelector('span').append(s); return e; }))));
    put('Key points', of.flatMap(p => p.texts.flatMap(t => (t.t || '').split('\n').filter(l => l.startsWith('* ')).map(l => line('star', plain(l.slice(2)), go(p, t.y), right(p))))));
    put('Marker', of.flatMap(p => p.ink.filter(k => k.tool === 'marker').map((k, i) => line('marker', 'Marked place ' + (i + 1), go(p, Math.min(...k.p.map(q => q[1])) - 30), right(p))))); put('Bookmarks', of.filter(p => p.mark).map(p => line('mark', p.name || 'New page', go(p, 0))));
    if (!any) box.append(empty('Mark words with Mark, or a line as Key point, and they are found here.'));
  }
};
// the parts of a page from top to bottom, for its outline
function parts(p) {
  const l = []; for (const t of p.texts) { if (t.img) { l.push(['Picture', t.y, 'pic']); continue; } const h = t.t.split('\n'); let n = 0; h.forEach((s, i) => { if (s.startsWith('# ')) l.push([plain(s.slice(2)), t.y + i * 36, 'head']); else if (s.trim() && !n++) l.push([plain(s).replace(/^[•★] /, '').replace(/^(.{34}\S*).*/, '$1 …'), t.y + i * 36, t.sticky ? 'sticky' : 'text']); if (s.startsWith('# ')) n = 0; }); }
  const b = p.ink.length && bounds(p); if (b) l.push(['Drawing', b[1] - 20, 'draw']); return l.sort((a, b) => a[1] - b[1]);
}

const Menu = {
  show(kind, at, items) {
    closePanels(menu); menu.kind = kind; menu.textContent = ''; for (const [icon, text, go, on] of items) { if (icon === 'p') { menu.append(el('p', '', text)); continue; } const b = el('button', '', '', () => { menu.hidden = true; go(); }); b.onpointerdown = ev => { if (document.activeElement?.tagName === 'TEXTAREA') ev.preventDefault(); }; if (icon) b.innerHTML = svg(ICON[icon]); b.append(text); if (on !== undefined) b.setAttribute('aria-pressed', Boolean(on)); menu.append(b); }
    menu.hidden = false; const r = at.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight, left = r.width ? r.left - LEFT + r.width / 2 - w / 2 : VW, low = r.bottom + 6 + h > innerHeight - 8; Object.assign(menu.style, { left: clamp(left, 8, VW - w - 8) + 'px', top: (low ? Math.max(8, Math.min(r.top, innerHeight - h - 8)) : r.bottom + 6) + 'px' });
  }
};
const popUp = (kind, at, items) => { if (!menu.hidden && menu.kind === kind) return closePanels(); Menu.show(kind, at, items); };
const Settings = {
  mode: 'auto', finger: true, dark: () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches,
  look(m) { this.mode = m; if (m === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = m; readColours(); Frame.sync(); wake(); },
  show(at) { popUp('settings', at, [['p', 'Look'], ['', 'Like my device', () => this.look('auto'), this.mode === 'auto'], ['', 'Light', () => this.look('light'), this.mode === 'light'], ['', 'Dark', () => this.look('dark'), this.mode === 'dark'], ['p', 'Writing'], ['', 'A finger draws too', () => { this.finger = !this.finger; }, this.finger]]); }
};
// the home of every new thing on a page: a later feature gets a line here and the first bar stays as it is
const ADD = [['link', 'Link to a page', () => Page.addLink()], ['picture', 'Picture', () => $('#file').click()], ['sticky', 'Sticky note', () => Page.addSticky()], ['resources', 'Resource', () => Context.show('Resources')]];
function layerMenu(e) { const at = e.currentTarget; popUp('layers', at, [['box', 'Words', 'words'], ['brush', 'Drawing', 'drawing'], ['marker', 'Marker', 'marker'], ['picture', 'Pictures', 'pictures']].map(([i, t, k]) => [i, t, () => { Page.off.has(k) ? Page.off.delete(k) : Page.off.add(k); for (const c of ['words', 'pictures']) pageEl.classList.toggle('no-' + c, Page.off.has(c)); wake(); layerMenu({ currentTarget: at }); }, !Page.off.has(k)])); }
// More: everything that is not needed every minute, so that the bar stays short
function dotsMenu(e) {
  const at = e.currentTarget, hide = narrow() ? [] : [['fold', 'Hide this bar', () => Frame.fold()]]; if (!Page.open) return popUp('dots', at, [...(focus ? [...(narrow() ? [['edit', 'Edit', edit, editing]] : []), ['sort', 'Sort by name', sortNames]] : [['roll', 'Roll all up', rollAll], ['open', 'Open all', openAll]]), ['usual', 'Usual size', () => resize(0)], ['search', 'Search', () => Search.show()], ['projects', 'Projects', () => Side.show('projects')], ...hide]);
  const p = Page.open.page, q = PROJECTS.filter(q => q.list.includes(p.id)), t = Page.typing() && Page.typing() !== nameEl && narrow() ? Page.last : null; popUp('dots', at, [...(t ? Page.letters(t)[0].filter(b => b.rare).map(b => [b.id, b.name, b.go, b.on]) : []), ['mark', 'Bookmark', () => { p.mark = !p.mark; Side.fill(); Context.fill(); }, p.mark], ['review', 'Repeat', () => { p.again = !p.again; Side.fill(); Frame.sync(); }, p.again], ['projects', q.length ? 'In ' + q.map(q => q.name).join(', ') : 'Put into a project', () => popUp('project', at, [...PROJECTS.map(q => ['projects', q.name, () => { const i = q.list.indexOf(p.id); i < 0 ? q.list.push(p.id) : q.list.splice(i, 1); Side.fill(); }, q.list.includes(p.id)]), ['plus', 'New project', () => { Side.what = 'projects'; Side.way = 'Folder'; side.hidden = false; Side.fill(); Page.refit(); side.querySelector('.add').click(); }]])],
    ['many', 'Choose everything', () => Page.everything()], ['layers', 'Layers', () => layerMenu({ currentTarget: at })], ['usual', 'Usual size', () => { Page.zoomTo(Math.log(Page.fit().s), VW / 2, TOP); Page.bounds(); wake(); }], ...hide]);
}
function plusMenu(e) { popUp('plus', e.currentTarget, [...subjects.filter(s => !s.open).map(s => ['folder', s.name, leave(() => toggle(s.id, true))]), ['canvas', 'New subject', leave(newSubject)]]); }
function tabMenu(e) { popUp('tabs', e.currentTarget, ['table', ...tabs].map(id => [id === 'table' ? 'table' : 'folder', id === 'table' ? 'The whole table' : by(id).name, leave(() => look(id === 'table' ? null : id)), id === (Page.open ? Page.open.cid : focus || 'table')])); }

const MAIN = [['home', 'Home'], ['library', 'Library'], ['notebook', 'Notebook'], ['review', 'Review'], ['projects', 'Projects']], FOOT = [['look', 'Dark'], ['cog', 'Settings'], ['inbox', 'Inbox']];
function iconButton([id, name]) {
  const b = el('button', 'icon'); b.dataset.id = id; b.innerHTML = svg(ICON[id === 'look' ? (Settings.dark() ? 'sun' : 'moon') : id]); b.append(el('small', '', id === 'look' ? (Settings.dark() ? 'Light' : 'Dark') : name));
  b.onclick = () => { if (id === 'home') { closePanels(); return Move.first(leave(() => look(null))); } if (id === 'look') return Settings.look(Settings.dark() ? 'light' : 'dark'); if (id === 'cog') return Settings.show(b); Side.show(id); }; return b;
}
const Frame = {
  pad: () => narrow() ? 0 : (side.hidden ? 0 : side.offsetWidth) + (context.hidden ? 0 : context.offsetWidth),      // what the panels take from an open page
  fold() { document.documentElement.classList.toggle('folded'); if (document.documentElement.classList.contains('folded')) { Side.hide(); Context.hide(); } closePanels(); resized(); },
  build() { const m = el('div', 'main'), f = el('div', 'foot'); m.append(...MAIN.map(iconButton)); f.append(...FOOT.map(iconButton)); col.append(m, f); },
  sync() {
    const here = Page.open || focus; $('#ctx').hidden = !here; if (!here && !context.hidden) context.hidden = true; $('#ctx').setAttribute('aria-expanded', !context.hidden); for (const b of document.querySelectorAll('.panel')) b.setAttribute('aria-expanded', !side.hidden); document.documentElement.classList.toggle('both', !side.hidden && !context.hidden);
    app.style.setProperty('--pad', this.pad() + 'px'); const on = side.hidden ? (here ? 'notebook' : 'home') : Side.what, due = pages().filter(p => p.again).length; for (const b of col.querySelectorAll('.icon')) { b.classList.toggle('on', b.dataset.id === on); if (b.dataset.id === 'review') { let n = b.querySelector('b'); if (due && !n) b.append(n = el('b')); if (n) { n.textContent = due; n.hidden = !due; } } }
    const l = col.querySelector('[data-id=look]'); if (l && l.dark !== Settings.dark()) { l.dark = Settings.dark(); l.replaceWith(Object.assign(iconButton(FOOT[0]), { dark: l.dark })); } const sig = [Page.open?.pid, focus, tabs.length, Page.open?.page.name].join(); if (this.sig !== sig) { this.sig = sig; if (this.way !== 'Search' && Side.way !== 'Search') Side.fill(); Context.fill(); }
  }
};
