// The picture in link previews: a grid of the first five venue photos, made here
// when a chat app asks for it. The address changes with the photos, so each
// version is made once and then served from the CDN.
// Falls back to the first photo alone, then to preview.jpg.
import { redis, guard, venuePhotos } from './_store.js';

const W = 1200, H = 630, G = 8, h = (W - G) / 2, v = (H - G) / 2, q = (h - G) / 2;
const GRID = {
  1: [[0, 0, W, H]],
  2: [[0, 0, h, H], [h + G, 0, h, H]],
  3: [[0, 0, h, H], [h + G, 0, h, v], [h + G, v + G, h, v]],
  4: [[0, 0, h, v], [h + G, 0, h, v], [0, v + G, h, v], [h + G, v + G, h, v]],
  5: [[0, 0, h, H], [h + G, 0, q, v], [h + q + 2 * G, 0, q, v], [h + G, v + G, q, v], [h + q + 2 * G, v + G, q, v]],
};

export default async function handler(req, res) {
  if (guard(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });
  const send = b => {
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', process.env.PARTY_KEY ? 'private, no-store' : 'public, max-age=3600, s-maxage=86400');
    res.statusCode = 200;
    return res.end(b);
  };
  const plain = () => { res.statusCode = 302; res.setHeader('Location', '/preview.jpg'); return res.end(); };
  try {
    const ids = (await venuePhotos()).slice(0, 5);
    // A photo that can't be read is skipped rather than losing the whole picture
    const pics = (await Promise.all(ids.map(id => redis('GET', `farmhouse:photo:${id}:f`).catch(() => null)))).filter(Boolean).map(b => Buffer.from(b, 'base64'));
    if (!pics.length) return plain();
    try {
      const sharp = (await import('sharp')).default;
      const tiles = (await Promise.all(pics.map((p, i) => {
        const w = Math.round(GRID[pics.length][i][2]), t = Math.round(GRID[pics.length][i][3]);
        return sharp(p).resize(w, t, { fit: 'cover' }).toBuffer();
      }))).map((input, i) => ({ input, left: Math.round(GRID[pics.length][i][0]), top: Math.round(GRID[pics.length][i][1]) }));
      const grid = await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } }).composite(tiles).png().toBuffer();
      let out;
      for (const quality of [80, 68, 55, 42]) { out = await sharp(grid).jpeg({ quality }).toBuffer(); if (out.length <= 290000) break; }
      return send(out);
    } catch (e) { console.error('grid', e); return send(pics[0]); }
  } catch (e) { console.error(e); return plain(); }
}
