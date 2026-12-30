// GET  -> every edited record, as {id: {field: value}}
// POST {id: {field: value}} -> merges those fields. Each field is its own hash
// entry, so two people editing different fields never overwrite each other.
const HASH = 'farmhouse:items';
const KEYS = new Set(['kind', 'name', 'sec', 'who', 'note', 'ord', 'done', 'del', 'day', 'time', 'amt', 'by', 'seats', 'rsvp', 'adults', 'kids']);

async function redis(...cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `redis ${r.status}`);
  return j.result;
}

const okValue = v =>
  typeof v === 'boolean' || Number.isFinite(v) || (typeof v === 'string' && v.length <= 500) ||
  (Array.isArray(v) && v.length <= 60 && v.every(x => typeof x === 'string' && x.length <= 60));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (process.env.PARTY_KEY && req.headers['x-party-key'] !== process.env.PARTY_KEY) return res.status(401).json({ error: 'invite link needed' });
  if (!(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL)) return res.status(503).json({ error: 'storage not connected' });
  try {
    if (req.method === 'GET') {
      const flat = await redis('HGETALL', HASH), out = {};
      for (let i = 0; i < flat.length; i += 2) {
        const [id, key] = flat[i].split('|');
        (out[id] ??= {})[key] = JSON.parse(flat[i + 1]);
      }
      return res.status(200).json(out);
    }
    if (req.method === 'POST') {
      const body = req.body, args = [];
      if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length > 50) return res.status(400).json({ error: 'bad request' });
      for (const [id, fields] of Object.entries(body)) {
        if (!/^[a-z][a-z0-9-]{0,59}$/.test(id) || id === 'constructor' || !fields || typeof fields !== 'object') return res.status(400).json({ error: 'bad id' });
        for (const [k, v] of Object.entries(fields)) {
          if (!KEYS.has(k) || !okValue(v)) return res.status(400).json({ error: `bad ${k.slice(0, 20)}` });
          args.push(`${id}|${k}`, JSON.stringify(v));
        }
      }
      if (await redis('HLEN', HASH) > 20000) return res.status(400).json({ error: 'full' });
      if (args.length) await redis('HSET', HASH, ...args);
      return res.status(200).json({ ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'storage error' });
  }
}
