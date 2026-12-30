// Safety copies of the shared data, taken automatically before every restore.
// POST -> save a copy of the live data (newest 10 are kept)
// GET  -> [{at, items}], newest first
import { redis, guard, unpack, HASH } from './_store.js';

const LIST = 'farmhouse:safety';

export default async function handler(req, res) {
  if (guard(req, res)) return;
  try {
    if (req.method === 'POST') {
      const items = unpack(await redis('HGETALL', HASH));
      const at = new Date().toISOString();
      await redis('LPUSH', LIST, JSON.stringify({ at, items }));
      await redis('LTRIM', LIST, 0, 9);
      return res.status(200).json({ ok: true, at, records: Object.keys(items).length });
    }
    if (req.method === 'GET') return res.status(200).json((await redis('LRANGE', LIST, 0, 9)).map(x => JSON.parse(x)));
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'storage error' });
  }
}
