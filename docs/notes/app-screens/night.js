/* The frame that all three rooms share: icons and the glass sidebar. */
const ICON = {
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  note: '<path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 11h6M9 15h6"/>',
  tide: '<circle cx="12" cy="8" r="4.5"/><path d="M2 17c2.500-2 4.500-2 7 0s4.500 2 7 0 4-2 6-.6"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500" stroke-width="2.400"/>',
  left: '<path d="M14 6l-6 6 6 6"/>', right: '<path d="M10 6l6 6-6 6"/>',
  undo: '<path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/>',
};
const icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;
{
  const here = document.body.dataset.room;
  const rooms = [['home', 'home.html', 'Tonight', ''], ['note', 'note.html', 'Notes', '148'], ['tide', 'memory.html', 'Memory', '6']];
  const side = document.querySelector('.side');
  side.innerHTML = `<div class="dots" aria-hidden="true"><i></i><i></i><i></i></div><nav aria-label="Rooms">${rooms.map(([k, to, name, n]) =>
    `<a href="${to}"${k === here ? ' aria-current="page"' : ''}>${icon(k)}<span>${name}</span>${n && `<b>${n}</b>`}</a>`).join('')}</nav>${side.innerHTML}`;
  for (const e of document.querySelectorAll('[data-icon]')) e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon));
}
