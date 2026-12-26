// Back and Next, the search, the keys, and the start of everything.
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
// one search for pages, words and tools; the same field also picks the page a link leads to
const Search = {
  pick: null,
  show(pick) { closePanels(Search); this.pick = pick || null; const i = $('#find input'); $('#find').hidden = false; i.value = ''; i.placeholder = pick ? 'Link to which page?' : 'Pages, words, tools'; this.fill(i.value, $('#find ul')); i.focus({ preventScroll: true }); },
  hide() { if ($('#find').hidden) return; $('#find').hidden = true; $('#find input').blur(); this.pick = null; },
  commands() { return [['New page', () => newPage(focus || 'now')], ['New subject', leave(newSubject)], ['Roll all up', leave(() => { look(null); rollAll(); })], ['Open all', leave(() => { look(null); openAll(); })], ...Object.entries(Side.names).map(([id, n]) => [n, () => Side.show(id)]), ['The whole table', leave(() => look(null))], ['Light', () => Settings.look('light')], ['Dark', () => Settings.look('dark')]]; },
  fill(text, ul) {
    const q = text.trim().toLowerCase(), out = [], pick = this.pick; ul.textContent = '';
    if (q || pick) {
      for (const s of subjects) {
        if (!pick && s.name.toLowerCase().includes(q)) out.push([0, s.name, 'subject', () => { if (Page.open) Page.close(); s.open ? look(s.id) : toggle(s.id, true); Path.note(); }]);
        if (s.id !== 'now') for (const id of s.list) { const p = PAGES[id], n = (p.name || '').toLowerCase(), hit = n.startsWith(q) ? 0 : n.includes(q) ? 1 : !pick && p.texts.some(t => plain(t.t).toLowerCase().includes(q)) ? 3 : -1; if (p.name && hit >= 0 && !(pick && Page.open?.pid === id)) out.push([hit, p.name, s.name, () => pick ? pick(p) : Page.show(id, s.id)]); }
      }
      if (!pick) for (const [n, go] of this.commands()) if (n.toLowerCase().includes(q)) out.push([2, n, 'tool', go]);
    }
    out.sort((a, b) => a[0] - b[0]);
    for (const [, a, b, go] of out.slice(0, 40)) { const li = el('li'), e = el('button', '', '', () => { this.hide(); if (narrow()) Side.hide(); go(); }); e.append(el('b', '', a), el('span', '', b)); li.append(e); ul.append(li); }
    if (q && !out.length) ul.append(el('li', '', 'Nothing found'));
  }
};
$('#file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1200 / im.width), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); Page.addPicture(c.toDataURL('image/jpeg', .85), c.height / c.width); }; im.src = r.result; }; r.readAsDataURL(f); };

for (const [id, i] of [['back', 'back'], ['next', 'next'], ['ctx', 'outline'], ['plus', 'plus'], ['alltabs', 'under'], ['unfold', 'unfold']]) $('#' + id).innerHTML = svg(ICON[i]);
for (const b of document.querySelectorAll('.panel')) { b.innerHTML = svg(ICON.list); b.onclick = () => side.hidden ? Side.show(Side.what || 'notebook') : Side.hide(); }
$('#ctx').onclick = () => context.hidden ? Context.show(Context.part) : Context.hide(); $('#plus').onclick = plusMenu; $('#alltabs').onclick = tabMenu; $('#unfold').onclick = () => Frame.fold();
$('#back').onclick = () => { closePanels(); Move.first(() => Path.step(-1)); }; $('#next').onclick = () => { closePanels(); Move.first(() => Path.step(1)); };
$('#find input').oninput = e => Search.fill(e.target.value, $('#find ul')); view.addEventListener('pointerdown', () => closePanels(), true); pageEl.addEventListener('pointerdown', () => closePanels(), true);
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#find').hidden || !menu.hidden || (narrow() && !(side.hidden && context.hidden))) return closePanels(); if (Page.open && Page.typing()) { document.activeElement.blur(); return Page.tidy(); } if (Page.open && (Page.tool || Page.inserting)) return Page.down(); if (Page.open || !atHome()) $('#back').click(); return; }
  if (e.key === 'Enter' && document.activeElement === $('#find input')) return $('#find li button')?.click();
  const typing = ['TEXTAREA', 'INPUT'].includes(document.activeElement?.tagName);
  if (!typing && e.key === 'Delete' && Page.open && Page.chosen) return Page.remove();
  if (!(e.ctrlKey || e.metaKey)) return;
  const again = e.key === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'), where = Page.open ? Page : { undo, redo };
  if ((again || e.key === 'z') && !typing) { e.preventDefault(); again ? where.redo() : where.undo(); }
  const m = Page.typing?.() && Page.typing() !== nameEl && { b: '**', i: '_' }[e.key]; if (m) { e.preventDefault(); return around(m)(Page.last); }
  if (e.key === 'f' || e.key === 'k' || e.key === 'p') { e.preventDefault(); Search.show(); }
  if (['+', '=', '-', '0'].includes(e.key)) { e.preventDefault(); const d = e.key === '-' ? -.3 : .3; if (Page.open) { Page.zoomTo(e.key === '0' ? Math.log(Page.fit().s) : Page.v.tl + d, VW / 2, VH / 2); Page.bounds(); } else if (e.key === '0') look(null); else { cam.tl = clamp(cam.tl + d, ...limits()); where(); } wake(); }
});
function resized() { measure(); if (Page.open) { const f = Page.fit(); Object.assign(Page.v, { tx: f.x, ty: Math.min(f.y, Page.v.ty), tl: Math.log(f.s) }); Page.grow(); Page.bounds(); } wake(); }
let vw0 = innerWidth; addEventListener('resize', () => { if (Page.open && Page.typing() && innerWidth === vw0) return; vw0 = innerWidth; resized(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readColours(); Frame.sync(); wake(); }); new MutationObserver(() => { readColours(); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const newLetters = () => { for (const k in fell) delete fell[k]; wraps.clear(); for (const f of leaves.values()) f.sig = ''; arrange(); };
Frame.build(); readColours(); measure(); bar(); document.fonts.ready.then(() => { newLetters(); measure(); }); for (const f of ['20px Fell', '20px Garamond']) document.fonts.load(f).then(newLetters);
