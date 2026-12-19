# Divya Naad 🪷

**A quiet digital space for naam jaap, mantra chanting and mindful moments.**

Divya Naad is a free, mobile-first Progressive Web App (PWA). It combines a calm animated devotional atmosphere with spoken mantra playback and a simple repetition counter.

## Features

- Five selectable mantras: Sita Ram, Om Namah Shivaya, Om Namo Bhagavate Vasudevaya, Hare Krishna and Om Gan Ganapataye Namah.
- Peaceful animated Canvas background with floating lights, soft glows and mandala-inspired rings.
- Spoken mantra playback using the browser's built-in Web Speech API.
- Play, pause, resume and stop controls.
- Select an installed device voice and adjust chanting pace.
- Jaap targets: 11, 27, 54, 108, 216 or a custom repetition count.
- Automatic session completion when the selected target is reached.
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

The app uses the voices supplied by the browser and operating system. Voice quality, pronunciation and available languages vary by device; these are synthesized voices, not bundled human devotional recordings. The first Play tap starts speech playback. Keep the page open during chanting because mobile browsers may suspend speech when the screen locks or the app is backgrounded.

## Privacy and saved data

No account or backend is required. Preferences and the current repetition count are stored in the browser's local storage on the device. Clearing site data or using another browser/device will clear or not carry over that local progress.

## Offline support

The service worker caches the app shell and same-origin assets after the first successful visit. Speech synthesis depends on the browser and installed device voices, so chanting audio is not guaranteed to work offline.

## Tech stack

React · Vite · JavaScript · CSS · Canvas 2D · Web Speech API · PWA
