# Divya Naad 🪷

**A quiet digital space for naam jaap, mantra chanting and mindful moments.**

Divya Naad is a free, mobile-first Progressive Web App (PWA). It combines a calm animated devotional atmosphere with YouTube devotional video playback and an automatic Japam counter.

## Features

- Five selectable mantras: Sita Ram, Om Namah Shivaya, Om Namo Bhagavate Vasudevaya, Hare Krishna and Om Gan Ganapataye Namah.
- Peaceful animated Canvas background with floating lights, soft glows and mandala-inspired rings.
- YouTube video or Shorts link configurable separately for each mantra.
- YouTube IFrame Player API controls for play, pause, resume and stop.
- Configure how many complete japams are contained in one video.
- Automatic video replay; the counter increments after each completed video.
- Jaap targets: 11, 27, 54, 64, 108, 216 or a custom repetition count.
- Automatic session completion after a completed video reaches or passes the selected target.
- Manual count adjustment and reset.
- Saves the selected mantra, count, target and preferences locally on the device.
- Responsive mobile layout, keyboard focus styles and reduced-motion support.
- Installable PWA with a service worker for basic app-shell caching.

## Run locally

Requires Node.js 18 or newer.

```bash
git clone https://github.com/b123048-lgtm/Divya-Naad.git
cd Divya-Naad
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

The production files are generated in the `dist` directory.

## Free deployment with Cloudflare Pages

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Select **Create application → Pages → Connect to Git**.
3. Choose `b123048-lgtm/Divya-Naad`.
4. Set the production branch to `main`.
5. Set the build command to `npm run build` and the output directory to `dist`.
6. Save and deploy. Cloudflare provides a free `*.pages.dev` address.

## Audio and browser notes

The app streams videos through the official YouTube IFrame Player API. Add a video link for each mantra in Chanting Settings and enter the number of complete japams in that video. The app adds that number after each full video and replays it until the target is reached or passed. If the target is not divisible by the number of japams per video, the final count can exceed the target by up to one video's remaining japams. Some YouTube videos may disallow embedding; choose another video if the player reports an error. Keep the page open during chanting because mobile browsers may suspend playback in the background.

## Privacy and saved data

No account or backend is required. Preferences and the current repetition count are stored in the browser's local storage on the device. Clearing site data or using another browser/device will clear or not carry over that local progress.

## Offline support

The service worker caches the app shell and same-origin assets after the first successful visit. YouTube streaming requires an internet connection and is not available offline.

## Tech stack

React · Vite · JavaScript · CSS · Canvas 2D · Web Speech API · PWA
