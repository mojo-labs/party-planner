// Draws the PDF report in the app's own style: single column, outlined cards,
// thin dividers, round ticks, and one dedicated section per feature.
// Loaded only when someone exports.
window.makeReport = async function (sections, meta) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (const [w, style] of [[400, 'normal'], [600, 'bold']]) {
    const r = await fetch(`/vendor/inter-${w}.ttf`);
    if (!r.ok) throw new Error('font');
    const b = new Uint8Array(await r.arrayBuffer());
    let s = '';
    for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
    doc.addFileToVFS(`i${w}.ttf`, btoa(s));
    doc.addFont(`i${w}.ttf`, 'Inter', style);
  }
  // The app's icons, as small images
  const icon = {};
  const paint = (paths, color) => new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 120; c.getContext('2d').drawImage(im, 0, 0, 120, 120); ok(c.toDataURL('image/png')); };
    im.onerror = no;
    im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`);
  });
  for (const s of sections) { icon[s.key] = await paint(s.icon, '#0d0d0f'); icon[s.key + '!'] = await paint(s.icon, '#ffffff'); }

  // The font covers Latin text. Anything else is left out and reported back.
  let dropped = 0;
  const clean = t => String(t ?? '').replace(/₹/g, 'Rs ').replace(/[^\n\x20-\x7e\xa0-\xff\u0131\u0152\u0153\u2013\u2014\u2018-\u201e\u2022\u2026\u20ac]/gu, () => (dropped++, '')).replace(/ {2,}/g, ' ').trim();

  const W = 210, H = 297, M = 16, CW = W - 2 * M, TOP = 16, BOTTOM = H - 17, PAD = 5, K = 0.3528;
  const INK = [13, 13, 15], DIM = [109, 109, 117], LINE = [226, 226, 229], GREEN = [31, 164, 99];
  let y = TOP;
  const font = (size, bold, color = INK) => { doc.setFont('Inter', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...color); };
  const lines = (t, w, size, bold) => { font(size, bold); return clean(t).split('\n').flatMap(p => (p ? doc.splitTextToSize(p, w) : [])); };
  const lh = size => size * K * 1.32;
  // Text whose first line is centred on cy
  const put = (ls, x, cy, size, bold, color, align = 'left') => { font(size, bold, color); [].concat(ls).forEach((t, i) => doc.text(t, x, cy + size * K * 0.36 + i * lh(size), { align })); };
  const page = () => { doc.addPage(); y = TOP; };
  const stroke = (c = LINE, w = 0.25) => { doc.setDrawColor(...c); doc.setLineWidth(w); };
  const card = (x, top, w, h) => { stroke(); doc.roundedRect(x, top, w, h, 2.6, 2.6, 'S'); };
  const bar = (x, top, w, ratio) => {
    doc.setFillColor(...LINE); doc.roundedRect(x, top, w, 1.3, 0.65, 0.65, 'F');
    const f = Math.max(0, Math.min(1, ratio)) * w;
    if (f > 1.3) { doc.setFillColor(...INK); doc.roundedRect(x, top, f, 1.3, 0.65, 0.65, 'F'); }
  };
  const tick = (cx, cy, on) => {
    if (!on) { stroke([176, 176, 184], 0.32); doc.circle(cx, cy, 2, 'S'); return; }
    doc.setFillColor(...INK); doc.circle(cx, cy, 2.1, 'F');
    stroke([255, 255, 255], 0.45); doc.lines([[0.75, 0.75], [1.35, -1.6]], cx - 1.02, cy + 0.12);
  };

  // An outlined card of rows. Splits cleanly across pages, repeating its heading.
  // row = { h, draw(x, top, w) }
  const listCard = ({ name, right, ratio, rows }) => {
    const HEAD = name ? 11 : 1.5, inner = CW - 2 * PAD;
    let i = 0, first = true;
    do {
      const least = HEAD + rows.slice(i, i + 2).reduce((n, r) => n + r.h, 0) + 1.5;
      if (y + least > BOTTOM && y > TOP) page();
      const top = y;
      if (name) {
        put(clean(name) + (first ? '' : ' (continued)'), M + PAD, top + 6, 11, true);
        if (right) put(clean(right), M + CW - PAD, top + 6, 9, false, DIM, 'right');
        if (ratio !== undefined && first) { font(9); const rw = doc.getTextWidth(clean(right)); bar(M + CW - PAD - rw - 31, top + 5.4, 28, ratio); }
      }
      y += HEAD;
      let n = 0;
      while (i < rows.length && (n === 0 || y + rows[i].h + 1.5 <= BOTTOM)) {
        if (n || name) { stroke(); doc.line(M + PAD, y, M + CW - PAD, y); }
        rows[i].draw(M + PAD, y, inner); y += rows[i].h; i++; n++;
      }
      y += 1.5; card(M, top, CW, y - top); y += 4; first = false;
      if (i < rows.length) page();
    } while (i < rows.length);
  };
  // Standard row: optional tick, name with a grey note under it, grey text on the right
  const row = ({ box, left, sub, right, lead, strong }) => {
    const inner = CW - 2 * PAD, x0 = box !== undefined ? 7.5 : lead !== undefined ? 24 : 0;
    const rl = right ? lines(right, 62, 9.5, strong) : [], rw = rl.length ? 66 : 0;
    const ll = lines(left, inner - x0 - rw, 10.5, true).length ? lines(left, inner - x0 - rw, 10.5, false) : ['-'];
    const sl = (sub ? lines(sub, inner - x0 - rw, 9, false) : []).slice(0, 48);
    const h = Math.max(ll.length * lh(10.5) + sl.length * lh(9), rl.length * lh(9.5)) + 3.4;
    return { h, draw: (x, top, w) => {
      const c = top + 1.7 + lh(10.5) / 2;
      if (box !== undefined) tick(x + 2.1, c, box);
      if (lead !== undefined) put(clean(lead), x, c, 10, true, lead === 'No time' ? DIM : INK);
      put(ll, x + x0, c, 10.5, false, box ? DIM : INK);
      if (box) { stroke(DIM, 0.25); font(10.5); ll.forEach((t, i) => doc.line(x + x0, c + i * lh(10.5), x + x0 + doc.getTextWidth(t), c + i * lh(10.5))); }
      put(sl, x + x0, top + 1.7 + ll.length * lh(10.5) + lh(9) / 2, 9, false, DIM);
      put(rl, x + w, c, 9.5, strong, strong ? INK : DIM, 'right');
    } };
  };
  // Equal cards in a grid
  const grid = (cells, cols, h, draw) => {
    const g = 3, w = (CW - g * (cols - 1)) / cols;
    for (let i = 0; i < cells.length; i += cols) {
      if (y + h > BOTTOM) page();
      cells.slice(i, i + cols).forEach((c, k) => { const x = M + k * (w + g); card(x, y, w, h); draw(c, x, y, w); });
      y += h + g;
    }
    y += 1;
  };
  const fit = (t, w, size, bold) => { font(size, bold); t = clean(t); if (doc.getTextWidth(t) <= w) return t; while (t && doc.getTextWidth(t + '…') > w) t = t.slice(0, -1); return t.trim() + '…'; };
  const label = t => { if (y + 24 > BOTTOM) page(); put(clean(t), M, y + 2, 10, true, DIM); y += 6.5; };

  // First page: title, then a card per feature, like the app's home screen
  doc.setProperties({ title: meta.title, creator: 'Farmhouse party planner' });
  doc.setFillColor(...GREEN); doc.roundedRect(-2, 15, 4, 15, 1.6, 1.6, 'F');
  font(24, true); const ts = Math.min(24, 24 * CW / doc.getTextWidth(clean(meta.title) || '-'));
  put(clean(meta.title), M, 19.5, ts, true); put(clean(meta.sub), M, 28, 11, false, DIM);
  y = 37;
  if (meta.cards.length > 1) {
    grid(meta.cards, 4, 17, (c, x, top, w) => {
      doc.addImage(icon[c.key], 'PNG', x + 3, top + 5.5, 6, 6);
      put(fit(c.title, w - 14, 10, true), x + 11.5, top + 6.3, 10, true); put(fit(c.text, w - 14, 8.5), x + 11.5, top + 11.3, 8.5, false, DIM);
    });
    y += 3;
  }

  const draw = {
    timeline(s) { for (const d of s.days) listCard({ name: d.name, rows: d.rows.map(r => row({ lead: r.time || 'No time', left: r.name, sub: r.note })) }); },
    checklist(s) { for (const c of s.cards) listCard({ name: c.name, right: c.right, ratio: c.ratio, rows: c.rows.map(row) }); },
    facts(s) { listCard({ rows: s.rows.map(r => { const vl = lines(r.v, CW - 2 * PAD - 52, 10.5).slice(0, 40); return { h: Math.max(1, vl.length) * lh(10.5) + 3.8, draw: (x, top) => { const c = top + 1.9 + lh(10.5) / 2; put(clean(r.k), x, c, 9.5, false, DIM); put(vl, x + 52, c, 10.5, false); } }; }) }); },
    guests(s) {
      grid(s.stats, s.stats.length, 17, ([n, t], x, top) => { put(String(n), x + 5, top + 6.6, 15, true); put(t, x + 5, top + 12.6, 9, false, DIM); });
      for (const g of s.groups) { label(`${g.name} (${g.cells.length})`); grid(g.cells, 3, 14, (c, x, top, w) => { put(fit(c.name, w - 8, 10.5, true), x + 4, top + 5, 10.5, true); put(fit(c.text, w - 8, 8.5), x + 4, top + 9.9, 8.5, false, DIM); }); }
      if (s.notes.length) listCard({ name: 'Guest notes', rows: s.notes.map(n => row({ left: n.name, sub: n.text })) });
    },
    money(s) {
      if (s.budget) { if (y + 21 > BOTTOM) page(); card(M, y, CW, 17); put(clean(s.budget.text), M + PAD, y + 6, 11, true); put(clean(s.budget.right), M + CW - PAD, y + 6, 9.5, false, DIM, 'right'); bar(M + PAD, y + 11.3, CW - 2 * PAD, s.budget.ratio); y += 21; }
      if (s.rows.length) listCard({ name: 'Paid so far', rows: s.rows.map(r => row({ ...r, strong: true })) });
      if (s.settle.length) listCard({ name: 'Settle up', rows: s.settle.map(([a, b, v]) => ({ h: 7.6, draw: (x, top, w) => {
        const c = top + 3.8, an = fit(a, 50, 10.5); put(an, x, c, 10.5, false);
        stroke(DIM, 0.35); doc.line(x + 54, c, x + 61, c); doc.lines([[1.5, 1.4], [-1.5, 1.4]], x + 59.5, c - 1.4);
        put(fit(b, 50, 10.5), x + 67, c, 10.5, false); put(clean(v), x + w, c, 10.5, true, INK, 'right');
      } })) });
    },
    notes(s) { for (const n of s.rows) listCard({ name: n.name, rows: lines(n.text, CW - 2 * PAD, 10).length ? lines(n.text, CW - 2 * PAD, 10).map((t, i) => ({ h: lh(10) + (i ? 0 : 1.8), draw: (x, top) => put(t, x, top + (i ? 0 : 1.8) + lh(10) / 2, 10, false) })).reduce((a, r) => { // group lines so no divider is drawn between them
      const last = a[a.length - 1]; if (last && last.h + r.h < 60) { const p = last.draw, h = last.h; last.draw = (x, t, w) => { p(x, t, w); r.draw(x, t + h, w); }; last.h += r.h; } else a.push({ ...r }); return a; }, []) : [] }); },
  };
  const rowsH = l => l.reduce((n, r) => n + r.h, 0);
  const size = { // rough height, to keep a short section on one page
    timeline: s => s.days.reduce((n, d) => n + 17 + rowsH(d.rows.map(r => row({ lead: '', left: r.name, sub: r.note }))), 0),
    checklist: s => s.cards.reduce((n, c) => n + 17 + rowsH(c.rows.map(row)), 0),
    facts: s => 6 + s.rows.reduce((n, r) => n + lines(r.v, CW - 62, 10.5).length * lh(10.5) + 3.8, 0),
    guests: s => 21 + s.groups.reduce((n, g) => n + 8 + Math.ceil(g.cells.length / 3) * 17, 0),
    money: s => (s.budget ? 21 : 0) + s.rows.length * 13 + s.settle.length * 7.6 + 34,
    notes: s => s.rows.reduce((n, r) => n + 18 + lines(r.text, CW - 10, 10).length * lh(10), 0),
  };
  for (const s of sections.filter(s => s.type)) {
    const h = 15 + size[s.type](s), room = BOTTOM - y;
    if (y > TOP && h > room && (h < BOTTOM - TOP || room < 110)) page();
    if (y > TOP) y += 3;
    doc.setFillColor(...INK); doc.roundedRect(M, y, 9, 9, 2.2, 2.2, 'F'); doc.addImage(icon[s.key + '!'], 'PNG', M + 1.9, y + 1.9, 5.2, 5.2);
    put(clean(s.title), M + 12.5, y + 4.6, 16, true); if (s.right) put(clean(s.right), M + CW, y + 4.8, 10, false, DIM, 'right');
    y += 13; draw[s.type](s);
  }
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p); stroke(); doc.line(M, H - 12.5, W - M, H - 12.5);
    put(clean(meta.foot), M, H - 8.5, 8.5, false, DIM); put(`${p} of ${pages}`, W - M, H - 8.5, 8.5, false, DIM, 'right');
  }
  return { blob: doc.output('blob'), pages, dropped };
};
