// Builds the PDF report from plain data. Loaded only when someone exports.
// Two flowing columns on A4, so a full checklist fits on about two pages.
window.makeReport = async function (blocks, meta) {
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
  // The font covers Latin text. Anything else is left out and reported back.
  let dropped = 0;
  const clean = t => String(t ?? '').replace(/→/g, '-').replace(/₹/g, 'Rs ').replace(/[^\n\x20-\x7e\xa0-\xff\u0131\u0152\u0153\u2013\u2014\u2018-\u201e\u2022\u2026\u20ac]/gu, () => (dropped++, '')).replace(/ {2,}/g, ' ').trim();

  const W = 210, H = 297, MX = 12, GAP = 8, CW = (W - 2 * MX - GAP) / 2, BOTTOM = H - 13;
  let page = 1, col = 0, top = 0, y = 0;
  const X = () => MX + col * (CW + GAP);
  const font = (size, bold, grey) => { doc.setFont('Inter', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(grey ? 105 : 13); };
  const LH = 0.44; // mm of line height per point
  const wrap = (t, w) => (t ? doc.splitTextToSize(t, w) : []);
  const next = () => { if (col === 0) col = 1; else { doc.addPage(); page++; col = 0; top = 14; } y = top; };
  const need = h => { if (y + h > BOTTOM && y > top) next(); };

  doc.setProperties({ title: meta.title, creator: 'Farmhouse party planner' });
  font(19, true); doc.text(clean(meta.title), MX, 18);
  font(9.5, false, true); doc.text(clean(meta.sub), MX, 23.6);
  doc.setDrawColor(13); doc.setLineWidth(0.4); doc.line(MX, 27, W - MX, 27);
  top = y = 32;

  const measure = r => {
    font(9.5, false);
    const box = r.box !== undefined ? 5 : 0;
    const right = wrap(clean(r.right), r.wideRight ? 40 : 32), rw = right.length ? Math.max(...right.map(t => doc.getTextWidth(t))) + 3 : 0;
    font(9.5, r.bold);
    const left = wrap(clean(r.left) || '-', CW - box - rw);
    font(8.2, false);
    const sub = r.sub ? clean(r.sub).split('\n').flatMap(t => wrap(t, CW - box - rw)) : [];
    return { box, left, sub, right, h: Math.max(left.length * 9.5 * LH + sub.length * 8.2 * LH, right.length * 9.5 * LH) + 1.7 };
  };
  const row = r => {
    let m = measure(r);
    // A very long note is split so it can never run off the page
    if (m.h > BOTTOM - top) { m.sub = m.sub.slice(0, 50); m.h = m.left.length * 9.5 * LH + m.sub.length * 8.2 * LH + 1.7; }
    need(m.h);
    const x = X(), b = y + 3.3;
    if (r.box !== undefined) {
      doc.setDrawColor(r.box ? 13 : 150); doc.setLineWidth(0.25);
      if (r.box) { doc.setFillColor(13); doc.roundedRect(x, y + 0.5, 3.2, 3.2, 0.6, 0.6, 'FD'); doc.setDrawColor(255); doc.setLineWidth(0.45); doc.lines([[0.7, 0.75], [1.2, -1.45]], x + 0.65, y + 2.15); }
      else doc.roundedRect(x, y + 0.5, 3.2, 3.2, 0.6, 0.6, 'S');
    }
    font(9.5, r.bold, r.box === true); m.left.forEach((t, i) => doc.text(t, x + m.box, b + i * 9.5 * LH));
    font(8.2, false, true); m.sub.forEach((t, i) => doc.text(t, x + m.box, b + (m.left.length * 9.5 + i * 8.2) * LH));
    font(9.5, false, true); m.right.forEach((t, i) => doc.text(t, x + CW, b + i * 9.5 * LH, { align: 'right' }));
    y += m.h;
  };

  for (const b of blocks) {
    if (b.title) {
      need(9 + 7 + (b.groups?.[0]?.rows[0] ? measure(b.groups[0].rows[0]).h : 5));
      if (y > top) y += 4;
      font(13, true); doc.text(clean(b.title), X(), y + 4.4);
      if (b.right) { font(9, false, true); doc.text(clean(b.right), X() + CW, y + 4.4, { align: 'right' }); }
      doc.setDrawColor(13); doc.setLineWidth(0.3); doc.line(X(), y + 6.4, X() + CW, y + 6.4); y += 8.4;
    }
    for (const g of b.groups) {
      if (g.name) {
        need(6 + (g.rows[0] ? measure(g.rows[0]).h : 0));
        y += 1.4; font(9.8, true); doc.text(clean(g.name), X(), y + 3.4);
        if (g.right) { font(8.6, false, true); doc.text(clean(g.right), X() + CW, y + 3.4, { align: 'right' }); }
        y += 5.4;
      }
      g.rows.forEach(row);
    }
  }
  for (let p = 1; p <= page; p++) {
    doc.setPage(p); font(8, false, true);
    doc.text(clean(meta.foot), MX, H - 7); doc.text(`${p} of ${page}`, W - MX, H - 7, { align: 'right' });
  }
  return { blob: doc.output('blob'), pages: page, dropped };
};
