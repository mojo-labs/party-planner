// Shared by the functions in this folder. The underscore keeps Vercel from routing to it.
export const HASH = 'farmhouse:items';
export const COVER = 'farmhouse:cover';

export async function redis(...cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || `redis ${r.status}`);
  return j.result;
}

// Shared access checks. Returns true when the request has been answered.
export function guard(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (process.env.PARTY_KEY && req.headers['x-party-key'] !== process.env.PARTY_KEY) return res.status(401).json({ error: 'invite link needed' }), true;
  if (!(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL)) return res.status(503).json({ error: 'storage not connected' }), true;
  return false;
}

export function unpack(flat) {
  const out = {};
  for (let i = 0; i < flat.length; i += 2) {
    const [id, key] = flat[i].split('|');
    (out[id] ??= {})[key] = JSON.parse(flat[i + 1]);
  }
  return out;
}
