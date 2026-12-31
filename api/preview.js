// What WhatsApp, iMessage, Slack and similar see when someone shares the link.
// They don't run the app, so vercel.json sends them here for the live title.
import { createHash } from 'node:crypto';
import { redis, venuePhotos, HASH } from './_store.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export default async function handler(req, res) {
  let title = 'Party planner', image = '/preview.jpg';
  // With an invite key set, the title stays private too
  if (!process.env.PARTY_KEY) {
    try {
      const [[name, del], photos] = await Promise.race([
        Promise.all([redis('HMGET', HASH, 'conf-title|name', 'conf-title|del'), venuePhotos()]),
        new Promise((_, no) => setTimeout(() => no(new Error('slow')), 2500)),
      ]);
      title = (name && del !== 'true' && JSON.parse(name)) || 'Farmhouse 31st';
      if (photos.length) image = `/api/cover?v=${createHash('sha1').update(photos.slice(0, 5).join()).digest('hex').slice(0, 12)}`;
    } catch (e) { console.error(e); }
  }
  const t = esc(title), d = 'Checklist, guests, venue, expenses and timeline.', host = esc(req.headers['x-forwarded-host'] || req.headers.host || '');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = 200;
  res.end(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${t}</title><meta name="robots" content="noindex"><meta name="description" content="${d}"><meta property="og:type" content="website"><meta property="og:url" content="https://${host}/"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:image" content="https://${host}${esc(image)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"></head><body><a href="/">${t}</a></body></html>`);
}
