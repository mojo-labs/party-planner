# Farmhouse party

Static page plus one function (`api/items.js`) that stores edits in Redis. No build step, no dependencies.

1. On vercel.com choose Add New > Project, import this repo and press Deploy (accept the defaults).
2. In the Vercel dashboard, open the project, go to Storage, create an Upstash Redis database (free plan) and connect it to this project.
3. In Deployments, redeploy the latest one so the site picks up the storage keys. After this, every push to `main` deploys by itself.

Optional: add an environment variable `PARTY_KEY` with any random text, redeploy, and share `https://your-site.vercel.app/?k=THAT_TEXT`. Without it, anyone who has the address can read and edit everything.

## Backup

Settings > Backup downloads every record as one JSON file. Restore puts everything back to that state, for everyone.

Every restore is guarded: the file is validated, all changes are listed for review, a safety copy of the live data is stored first (`api/safety.js`, newest 10), and the result is read back and compared. Files with a `basedOn` map are update files: they apply only their own edits and skip records changed since.

## PDF report

Settings > PDF report. Drawn in the browser by `report.js` with jsPDF and the Inter font, both kept in `vendor/`.

## Venue photos

Shrunk to JPEG on the phone, then stored in Redis by `api/photo.js` (60 max). Captions and order are normal records, so the JSON backup holds those but not the images themselves.

## Offline

`sw.js` lets the app open with no signal. The last synced data is kept on each phone and shown when the database can't be reached; edits made meanwhile sync later.

## Link previews

`vercel.json` sends preview bots (WhatsApp and similar) to `api/preview.js`, which returns the live home title and a picture: a grid of the first five venue photos (`api/cover.js`, made on the server with sharp), or `preview.jpg` when there are none.
