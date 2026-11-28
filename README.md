# Drift

A slow, short-form feed of the real world: landscapes, animals, skies, cities after dark, things being built, and people out in it. No ads, no algorithm, no infinite anything.

Footage comes from three places, all pulled live in the browser:

- **Pixabay** (recommended): free 4K drone, nature and city footage. It needs a key, issued instantly: sign up at <https://pixabay.com/>, open <https://pixabay.com/api/docs/> while logged in, copy the key shown at the top, then open **Sources** in the side panel and paste it. The key stays in your browser's local storage. Pixabay asks that responses be cached for 24 hours, so searches are kept in local storage too. Once a stock key is saved, Commons switches off unless you turn it back on under Sources.
- **Pexels**: cinematic, mostly vertical clips. Pexels has paused issuing new API keys (November 2026); if you already have one, paste it under **Sources** and it is used alongside Pixabay.
- **Wikimedia Commons**: real places filmed by people and public agencies, freely licensed, no key. Quality varies, so strict filters apply. It is the fallback when no stock key is present and can be toggled under Sources; with it on alongside a stock source, it fills one slot in four.
- **Instagram picks**: paste any public post or reel link under Sources and it plays in the **Picks** channel through Instagram's own embed, music included. Nothing is scraped or downloaded.

Each card shows who filmed it and under which licence, and the field notes link back to the source, to Wikipedia, and to a map when the clip is geotagged.

## Run it

Any static file server works. From this folder:

```bash
python3 -m http.server 4173
```

Then open <http://localhost:4173>. Opening `index.html` directly from disk also works in most browsers.

## Deploy it

It is three static files (`index.html`, `styles.css`, `app.js`). Drop them on GitHub Pages, Netlify, Cloudflare Pages or any web host.

## How the feed is built

- **Channels** (`TOPICS` in `app.js`) hold two phrase lists each: `px` for the stock sources (Pixabay, Pexels) and `q` for Commons. Each load runs three searches in parallel: three different channels in *Everything*, or three phrases from the chosen channel.
- **Commons filters** keep the feed about the world: at least 1280px on the long side, 5 seconds to 4 minutes long, a 1080p transcode, and a title and description that do not match the `BLOCK` list (lab footage, politics, war, disasters, weather bulletins, health, promos, screen recordings).
- **Pixabay filters**: film only (no animation), safe search, 4 to 90 seconds, 1080p or better, 4K preferred on desktop. Tags that suggest motion graphics, loops, AI-generated or abstract footage are skipped.
- **Pexels filters**: 4 to 90 seconds, portrait orientation, MP4 at 1080p or better, with the file closest to 4K on desktop and 720p on phones.
- **Variety**: at most 7 clips per query and 3 per uploader per load, then shuffled. Clips you have seen this session are not repeated.
- **Playback**: only the current clip and its neighbours hold a video source; everything else is unloaded. The 1080p VP9 transcode is preferred on desktop and 720p on phones, with a QuickTime fallback for browsers without VP9.
- **Pauses**: after every 18 clips a rest card lists where you have been.
- **Saved** and **hidden** clips, sound preference and current channel live in `localStorage` only.

## Controls

| Key | Action |
| --- | --- |
| ↓ / J / Space | Next clip |
| ↑ / K | Previous clip |
| M | Sound on/off |
| S | Save |
| N or I | Field notes |
| H | Hide this clip for good |
| Esc | Close panels |

Tap or click a clip to pause it.

## Ideas for later

- A map view of everything you have saved.
- Ambient music for silent stock clips.
- Uploads from other people, with the same curation rules.
- Accounts, so saved places follow you between devices.
