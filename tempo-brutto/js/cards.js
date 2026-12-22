// The card component, shared by every screen, and small DOM helpers.
(function () {
  const TB = window.TB, { CARDS, RARITY, EL } = TB;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  function face(id, { cost, power, fin = 0 } = {}) {
    const c = CARDS[id];
    return `<span class="c-art">${TB.art('card', id)}</span>${c.token ? '' : `<span class="c-cost">${cost ?? c.cost}</span>`}<span class="c-pow">${power ?? c.power}</span>
      <span class="c-foot"><b class="c-name">${c.short ? `<span class="lg">${esc(c.name)}</span><span class="sm">${esc(c.short)}</span>` : esc(c.name)}</b><span class="c-text">${esc(c.text) || '<i>No effect. Just weather.</i>'}</span></span><span class="c-el">${TB.ICON[c.el]}</span>${fin ? '<span class="c-shine"></span>' : ''}`;
  }
  const cls = (id, fin = 0) => `card el-${CARDS[id].el} r-${CARDS[id].rar} fin${fin}`;
  const cardHTML = (id, o = {}) => `<${o.tag || 'div'} class="${cls(id, o.fin)} ${o.cls || ''}" ${o.attr || ''}>${face(id, o)}${o.extra || ''}</${o.tag || 'div'}>`;
  const back = cover => `<span class="c-back">${TB.art('cover', cover)}<span class="c-strike"></span></span>`;
  // Big readable version used in every dialog
  const big = (id, fin = 0, extra = '') => { const c = CARDS[id]; return `<div class="big">${cardHTML(id, { fin, cls: 'huge' })}<div class="big-t"><h2>${esc(c.name)}</h2><p class="tags"><span class="tag el-${c.el}">${TB.ICON[c.el]}${EL[c.el].name}</span>${c.token ? '' : `<span class="tag">${RARITY[c.rar].name}</span>`}</p><p>${esc(c.text) || 'No effect. Just weather.'}</p><p class="fl">${esc(c.flavour)}</p>${extra}</div></div>`; };

  // Dialogs: one at a time, focus kept inside, Escape closes unless told not to
  let open = null;
  function dialog(html, { onclose, lock, cls: k = '' } = {}) {
    close(); const from = document.activeElement;
    const el = h(`<div class="veil ${k}"><div class="dlg" role="dialog" aria-modal="true" tabindex="-1">${lock ? '' : '<button class="x" aria-label="Close" data-close></button>'}${html}</div></div>`);
    document.body.append(el); open = { el, onclose, from, lock };
    el.addEventListener('click', e => { if (!lock && (e.target === el || e.target.closest('[data-close]'))) close(); });
    $('.dlg', el).focus({ preventScroll: true }); return el;
  }
  function close() { if (!open) return; const o = open; open = null; o.el.remove(); if (o.from && o.from.isConnected) o.from.focus({ preventScroll: true }); if (o.onclose) o.onclose(); }
  addEventListener('keydown', e => {
    if (!open) return; if (e.key === 'Escape' && !open.lock) { e.stopPropagation(); close(); }
    if (e.key === 'Tab') { const f = $$('button:not(:disabled),input,textarea,select,a[href]', open.el); if (!f.length) return e.preventDefault(); const a = document.activeElement, i = f.indexOf(a); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  }, true);
  let tq = null;
  function toast(t) { $('#toast').textContent = t; $('#toast').classList.add('on'); clearTimeout(tq); tq = setTimeout(() => $('#toast').classList.remove('on'), 2600); }
  Object.assign(TB, { $, $$, esc, h, face, cardCls: cls, cardHTML, cardBack: back, bigCard: big, dialog, closeDialog: close, dialogOpen: () => !!open, toast });
})();
