// Venue photos. Each photo is stored once and never changes, in two sizes:
// t = small card, f = full view. Captions and order live with the other records,
// and deleting one there keeps the image, so Undo and backups can bring it back.
// GET ?id=&s=t|f -> image/jpeg    POST {id, t, f} -> save (base64 JPEG)
import { redis, guard } from './_store.js';

const KEY = (id, s) => `farmhouse:photo:${id}:${s}`, SET = 'farmhouse:photos', MAX = 60;
const okId = id => typeof id === 'string' && /^ph[a-z0-9]{6,30}$/.test(id);
const isJpeg = (v, max) => typeof v === 'string' && v.length <= max && v.startsWith('/9j/') && /^[A-Za-z0-9+/]+={0,2}$/.test(v);

export default async function handler(req, res) {
  if (guard(req, res)) return;
  try {
    if (req.method === 'GET') {
      const q = new URL(req.url, 'http://x').searchParams, id = q.get('id'), s = q.get('s');
      if (!okId(id) || !['t', 'f'].includes(s)) return res.status(400).json({ error: 'bad request' });
      const b = await redis('GET', KEY(id, s));
      if (!b) return res.status(404).json({ error: 'not found' });
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      // With an invite key, only the viewer's own browser may cache it
      res.setHeader('Cache-Control', process.env.PARTY_KEY ? 'private, max-age=31536000, immutable' : 'public, max-age=31536000, s-maxage=31536000, immutable');
      res.statusCode = 200;
      return res.end(Buffer.from(b, 'base64'));
    }
    if (req.method === 'POST') {
      const { id, t, f } = req.body || {};
      if (!okId(id) || !isJpeg(t, 120000) || !isJpeg(f, 900000)) return res.status(400).json({ error: 'bad photo' });
      if (await redis('SCARD', SET) >= MAX) return res.status(409).json({ error: 'full' });
      // NX: an existing photo can never be overwritten
      await redis('SET', KEY(id, 'f'), f, 'NX');
      await redis('SET', KEY(id, 't'), t, 'NX');
      await redis('SADD', SET, id);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'storage error' });
  }
}
