# Divya Naad 🪷

A mobile-first naam jaap and mantra meditation PWA with a continuously animated Canvas atmosphere and spoken mantra playback.

## Features
- Five selectable mantras, including Sita Ram, Om Namah Shivaya and Om Namo Bhagavate Vasudevaya.
- Ambient animated background with drifting particles, soft light and mandala rings.
- Repetition counter, configurable jaap target, progress indicator and manual count controls.
- Spoken mantra playback using the browser's built-in Web Speech API.
- Voice selection and chanting pace controls.
- Installable PWA with a basic service worker cache.
- Responsive layout and reduced-motion support.

## Run locally
Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build
```bash
npm run build
npm run preview
```

## Deploy free
1. Push this repository to GitHub.
2. In Cloudflare Pages, choose **Create a project** and connect this repository.
3. Set build command to `npm run build` and build output directory to `dist`.
4. Deploy. Cloudflare provides a free `*.pages.dev` address.

## Audio note
The first Play tap starts speech playback. The app uses voices supplied by the device/browser, so voice quality and available languages vary. This initial version does not bundle licensed human devotional recordings. Keep the page open during chanting: mobile browsers can suspend speech when the screen is locked or the app is backgrounded.

## Offline note
The service worker caches the app shell and same-origin assets after the first visit. Browser speech voices are provided by the operating system and may not be available offline on every device.

## Tech
React · Vite · CSS · Canvas 2D · Web Speech API · PWA
