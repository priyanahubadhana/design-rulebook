// Marks inside a text, in the way of Obsidian: **bold**, _italic_, ~~strike~~, ==marked==, [[link to a page]], and at the start of a line
// "# " heading, "- " list, "* " key point. While a text is written its marks are seen; afterwards it is shown as it is meant.
const LINE = [['# ', 'head'], ['- ', 'item'], ['* ', 'key']], WORD = /(\[\[.+?\]\]|\*\*.+?\*\*|~~.+?~~|==.+?==|(?<![\w_])_[^_\n]+_(?![\w_]))/;
const marked = t => WORD.test(t) || t.split('\n').some(l => LINE.some(([m]) => l.startsWith(m)));
const kindOf = l => LINE.find(([m]) => l.startsWith(m)) || ['', ''];
const plain = t => (t || '').split('\n').map(l => { const [m, k] = kindOf(l); return (k === 'item' ? '• ' : k === 'key' ? '★ ' : '') + l.slice(m.length); }).join('\n').replace(/\[\[|\]\]|\*\*|~~|==/g, '').replace(/(?<![\w_])_([^_\n]+)_(?![\w_])/g, '$1');
function words(into, t) {
  for (const s of t.split(WORD)) {
    if (!s) continue; const m = WORD.test(s) && [['[[', 2], ['**', 2, 'b'], ['~~', 2, 's'], ['==', 2, 'mark'], ['_', 1, 'i']].find(([a]) => s.startsWith(a)); if (!m) { into.append(s); continue; }
    if (m[0] === '[[') { into.append(linkTo(s.slice(2, -2))); continue; } const e = document.createElement(m[2]); words(e, s.slice(m[1], -m[1])); into.append(e);
  }
}
function showMarks(box, t) { for (const l of t.split('\n')) { const [m, k] = kindOf(l), d = document.createElement('div'); d.className = k; words(d, l.slice(m.length)); if (!d.childNodes.length) d.append('\u200b'); box.append(d); } }
// what the buttons do: around the chosen words, or the word where the cursor stands; at the start of the line
function changed(t, value, a, b) { Page.keep(); t.el.value = value; t.el.setSelectionRange(a, b); t.el.oninput(); Page.tools(); }
function around(m) {
  return t => { const e = t.el, v = e.value; let a = e.selectionStart, b = e.selectionEnd; if (a === b) { while (a && /\S/.test(v[a - 1])) a--; while (b < v.length && /\S/.test(v[b])) b++; } const n = m.length; if (a === b) return changed(t, v.slice(0, a) + m + m + v.slice(a), a + n, a + n);
    if (v.slice(a, a + n) === m && v.slice(b - n, b) === m && b - a > 2 * n) return changed(t, v.slice(0, a) + v.slice(a + n, b - n) + v.slice(b), a, b - 2 * n); if (v.slice(a - n, a) === m && v.slice(b, b + n) === m) return changed(t, v.slice(0, a - n) + v.slice(a, b) + v.slice(b + n), a - n, b - n);
    changed(t, v.slice(0, a) + m + v.slice(a, b) + m + v.slice(b), a, b + 2 * n); };
}
function before(m) {
  return t => { const e = t.el, v = e.value, a = v.lastIndexOf('\n', e.selectionStart - 1) + 1, l = v.slice(a), [old] = kindOf(l), add = old === m ? '' : m, d = add.length - old.length; changed(t, v.slice(0, a) + add + l.slice(old.length), Math.max(a, e.selectionStart + d), Math.max(a, e.selectionEnd + d)); };
}
const MARKS = [['bold', 'Bold', around('**')], ['italic', 'Italic', around('_')], ['strike', 'Strike', around('~~')], ['marker', 'Mark', around('==')], ['head', 'Heading', before('# ')], ['bullets', 'List', before('- ')], ['star', 'Key point', before('* ')]];
