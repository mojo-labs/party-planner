// The picture in link previews: a grid of the venue photos, drawn by a phone
// that has the planner open (see "Link preview picture" in app.js).
// GET -> image/jpeg    GET ?info=1 -> {sig}    POST {sig, img} -> save, empty sig clears it
import { redis, guard, COVER } from './_store.js';

export default async function handler(req, res) {
  if (guard(req, res)) return;
  try {
    if (req.method === 'GET') {
      if (new URL(req.url, 'http://x').searchParams.has('info')) return res.status(200).json({ sig: (await redis('HGET', COVER, 'sig')) || '' });
      const b = await redis('HGET', COVER, 'img');
      if (!b) { res.statusCode = 302; res.setHeader('Location', '/preview.jpg'); return res.end(); }
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      // The address carries a version, so each picture can be kept
      res.setHeader('Cache-Control', process.env.PARTY_KEY ? 'private, no-store' : 'public, max-age=86400, s-maxage=86400');
      res.statusCode = 200;
      return res.end(Buffer.from(b, 'base64'));
    }
    if (req.method === 'POST') {
      const { sig, img } = req.body || {};
      if (sig === '') { await redis('DEL', COVER); return res.status(200).json({ ok: true }); }
      if (typeof sig !== 'string' || !/^[a-z0-9.]{1,200}$/.test(sig) || typeof img !== 'string' || img.length > 500000 || !img.startsWith('/9j/') || !/^[A-Za-z0-9+/]+={0,2}$/.test(img)) return res.status(400).json({ error: 'bad picture' });
      await redis('HSET', COVER, 'sig', sig, 'img', img);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'storage error' });
  }
}
