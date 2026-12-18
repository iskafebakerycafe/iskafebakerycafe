/* =========================================================================
   ISKAFE · FAQ  (faq.html)
   Content lives in js/faq-data.js. This file only renders and wires it up.
   Uses the shared helpers from main.js ($, $$).
   ========================================================================= */
(() => {
  const root = $('#faq');
  if (!root || typeof FAQ_ITEMS === 'undefined') return;

  if (!('inert' in HTMLElement.prototype)) root.classList.add('no-inert');

  const list = $('#fq-list'), chipsEl = $('#fq-chips'), status = $('#fq-status');
  const input = $('#fq-search'), clearBtn = $('#fq-clear');
  const empty = $('#fq-empty'), emptyMsg = $('#fq-empty-msg'), emptyBtn = $('#fq-empty-btn');

  /* ---------- text helpers ---------- */
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* "fold" = lower-case, strip accents (España → espana) and unify curly/straight quotes.
     It always returns a string of the SAME length, so match positions line up with the original text. */
  const fold = s => {
    let o = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      let f = /[\u2018\u2019]/.test(ch) ? "'" : ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      o += f.length === 1 ? f : ch;
    }
    return o;
  };
  const textOf = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };

  /* ---------- build the DOM from the data ---------- */
  const published = FAQ_ITEMS.filter(it => typeof it.a === 'function' || (typeof it.a === 'string' && it.a.trim())); // unanswered entries never render
  const groups = FAQ_GROUPS.map(g => ({ ...g, items: [] }));
  const gById = Object.fromEntries(groups.map(g => [g.id, g]));

  const items = published.map((it, n) => {
    const html = typeof it.a === 'function' ? it.a() : it.a;
    const el = document.createElement('div');
    el.className = 'fq-item';
    el.innerHTML =
      `<h4 class="fq-h"><button type="button" class="fq-q" id="fq-q${n}" aria-expanded="false" aria-controls="fq-a${n}">` +
      `<span class="fq-qt"></span><span class="fq-ic" aria-hidden="true"></span></button></h4>` +
      `<div class="fq-a" id="fq-a${n}"><div class="fq-ai"><div class="fq-body">${html}</div>` +
      (it.link ? `<p class="fq-lk"><a class="btn alt fq-link" href="${it.link[1]}">${esc(it.link[0])} →</a></p>` : '') +
      `</div></div>`;
    const rec = {
      el, cat: it.cat, btn: $('.fq-q', el), qt: $('.fq-qt', el), body: $('.fq-body', el), panel: $('.fq-a', el),
      qHTML: esc(it.q), aHTML: html, hay: fold(it.q + ' ' + textOf(html)), match: true, marked: false
    };
    rec.qt.innerHTML = rec.qHTML;
    rec.panel.inert = true;                       // closed answers are out of the tab order and invisible to screen readers
    (gById[it.cat] || gById.about).items.push(rec);
    return rec;
  });

  groups.forEach(g => {
    g.el = document.createElement('section');
    g.el.className = 'fq-group';
    g.el.setAttribute('aria-labelledby', 'fq-g-' + g.id);
    g.el.innerHTML =
      `<div class="fq-sep" aria-hidden="true"><i></i><img src="img/bean1.png" alt=""><i></i></div>` +
      `<h3 class="fq-gh" id="fq-g-${g.id}"><img class="art sm" src="img/${g.icon}" alt=""><span>${esc(g.label)}</span></h3>`;
    g.items.forEach(r => g.el.append(r.el));
    g.el.hidden = !g.items.length;
    list.append(g.el);
  });

  /* ---------- filter chips ---------- */
  const chipDefs = [{ id: 'all', label: 'All' }, ...groups.filter(g => g.chip && g.items.length).map(g => ({ id: g.id, label: g.chip }))];
  const chips = chipDefs.map(c => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fq-chip'; b.dataset.cat = c.id;
    b.innerHTML = `<span class="fq-cl">${esc(c.label)}</span><b class="fq-cn" aria-hidden="true"></b>`;
    chipsEl.append(b);
    return b;
  });
  const labelOf = id => (chipDefs.find(c => c.id === id) || {}).label || '';

  /* ---------- accordion (one open at a time) ---------- */
  let openRec = null, scrollT;
  const setOpen = (r, on) => { r.el.classList.toggle('open', on); r.btn.setAttribute('aria-expanded', on); r.panel.inert = !on; };
  function toggle(r) {
    const willOpen = !r.el.classList.contains('open');
    if (openRec && openRec !== r) setOpen(openRec, false);
    setOpen(r, willOpen);
    openRec = willOpen ? r : null;
    clearTimeout(scrollT);
    if (willOpen) scrollT = setTimeout(() => {   // once it has unfolded, make sure the whole answer is on screen
      const b = r.el.getBoundingClientRect();
      if (b.bottom > innerHeight - 12 || b.top < 0) r.el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    }, 380);
  }
  items.forEach(r => r.btn.addEventListener('click', () => toggle(r)));

  /* ---------- highlighting matched words ---------- */
  function mark(rootEl, toks) {
    const w = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      const txt = n.nodeValue, f = fold(txt), rg = [];
      toks.forEach(t => { let i = -1; while ((i = f.indexOf(t, i + 1)) > -1) rg.push([i, i + t.length]); });
      if (!rg.length) return;
      rg.sort((a, b) => a[0] - b[0]);
      const merged = [rg[0].slice()];
      rg.slice(1).forEach(([s, e]) => { const l = merged[merged.length - 1]; if (s <= l[1]) l[1] = Math.max(l[1], e); else merged.push([s, e]); });
      const frag = document.createDocumentFragment(); let p = 0;
      merged.forEach(([s, e]) => {
        if (s > p) frag.append(txt.slice(p, s));
        const m = document.createElement('mark'); m.textContent = txt.slice(s, e); frag.append(m); p = e;
      });
      if (p < txt.length) frag.append(txt.slice(p));
      n.replaceWith(frag);
    });
  }

  /* ---------- search + filter ---------- */
  let cat = 'all';
  function apply() {
    const q = input.value.trim(), toks = [...new Set(fold(q).split(/\s+/).filter(Boolean))];
    const counts = { all: 0 };
    let shown = 0;
    items.forEach(r => {
      r.match = toks.every(t => r.hay.includes(t));
      if (r.match) { counts.all++; counts[r.cat] = (counts[r.cat] || 0) + 1; }
      const vis = r.match && (cat === 'all' || r.cat === cat);
      r.el.hidden = !vis;
      if (vis) shown++;
      if (!vis && r.el.classList.contains('open')) { setOpen(r, false); if (openRec === r) openRec = null; }
      if (vis && (toks.length || r.marked)) {           // (re)paint highlights from the pristine text
        r.qt.innerHTML = r.qHTML; r.body.innerHTML = r.aHTML;
        if (toks.length) { mark(r.qt, toks); mark(r.body, toks); }
        r.marked = toks.length > 0;
      }
    });
    groups.forEach(g => { g.el.hidden = !g.items.some(r => !r.el.hidden); });

    chips.forEach(b => {
      const id = b.dataset.cat, n = counts[id] || 0, on = id === cat;
      b.setAttribute('aria-pressed', on);
      $('.fq-cn', b).textContent = n;
      b.classList.toggle('zero', !n);
    });
    clearBtn.hidden = !input.value;

    const total = items.length;
    status.textContent = !shown ? 'No questions found'
      : (q || cat !== 'all') ? `Showing ${shown} of ${total} questions` : `All ${total} questions`;

    empty.hidden = shown > 0;
    if (!shown) {
      const where = cat !== 'all' ? ` in ${labelOf(cat)}` : '';
      emptyMsg.textContent = q
        ? `We couldn\u2019t find a question that matches \u201C${q}\u201D${where}. Try a different word${cat !== 'all' && counts.all ? ', or search all categories' : ''}.`
        : 'Nothing here yet.';
      const wide = cat !== 'all' && counts.all > 0;
      emptyBtn.textContent = wide ? 'Search all categories' : 'Clear search';
      emptyBtn.dataset.mode = wide ? 'all' : 'clear';
    }
  }

  function setCat(id) { cat = id; apply(); }
  chips.forEach(b => b.addEventListener('click', () => setCat(b.dataset.cat)));
  input.addEventListener('input', apply);
  clearBtn.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
  emptyBtn.addEventListener('click', () => {
    if (emptyBtn.dataset.mode === 'all') setCat('all'); else { input.value = ''; apply(); }
    input.focus();
  });

  /* ---------- keyboard ---------- */
  const visibleQs = () => items.filter(r => !r.el.hidden).map(r => r.btn);
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape' && input.value) { input.value = ''; apply(); e.preventDefault(); }
    else if (e.key === 'ArrowDown') { const q = visibleQs()[0]; if (q) { q.focus(); e.preventDefault(); } }
  });
  list.addEventListener('keydown', e => {            // accordion: ↑ ↓ Home End move between questions
    const b = e.target.closest('.fq-q'); if (!b) return;
    const qs = visibleQs(), i = qs.indexOf(b); let t;
    if (e.key === 'ArrowDown') t = qs[Math.min(i + 1, qs.length - 1)];
    else if (e.key === 'ArrowUp') { if (i === 0) { input.focus(); e.preventDefault(); return; } t = qs[i - 1]; }
    else if (e.key === 'Home') t = qs[0];
    else if (e.key === 'End') t = qs[qs.length - 1];
    if (t) { t.focus(); e.preventDefault(); }
  });
  chipsEl.addEventListener('keydown', e => {          // filters: ← → Home End move between chips
    const i = chips.indexOf(document.activeElement); if (i < 0) return; let t;
    if (e.key === 'ArrowRight') t = chips[(i + 1) % chips.length];
    else if (e.key === 'ArrowLeft') t = chips[(i - 1 + chips.length) % chips.length];
    else if (e.key === 'Home') t = chips[0];
    else if (e.key === 'End') t = chips[chips.length - 1];
    if (t) { t.focus(); e.preventDefault(); }
  });

  apply();
})();
