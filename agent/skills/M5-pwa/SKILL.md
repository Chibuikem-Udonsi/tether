# M5 Skill File — PWA + Deploy

> Read CLAUDE.md and PROJECT.md first, then this file.
> Do not begin building until all three are read.

---

## What M5 Covers

M5 turns Tether into a real installable app and puts it live on the internet. By the end of this milestone:
- Tether is installable on your phone home screen
- Tether is installable on your laptop browser
- Tether works offline after first load
- Tether is live at a public Vercel URL
- The deployed URL is smoke tested on both devices

M5 is complete when you can open the Vercel URL on your phone, tap "Add to Home Screen", and launch Tether like a native app with no browser bar.

---

## What M5 Does NOT Cover

- Any UI changes or new features — the app is frozen visually
- Any bug fixes beyond what's needed to deploy
- V2 features — cross-section linking, nested goals, etc.

---

## Tasks

### M5-T1: Install and configure vite-plugin-pwa

Install the plugin:
```bash
npm install -D vite-plugin-pwa
```

Update `vite.config.js`:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'Tether',
        short_name: 'Tether',
        description: 'Your personal productivity system',
        theme_color: '#0f0f0f',
        background_color: '#0f0f0f',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365
              }
            }
          }
        ]
      }
    })
  ],
})
```

---

### M5-T2: Create app icons

Tether needs two icon sizes for PWA install: 192x192 and 512x512.

Create a `public/icons/` folder and place both icons there:
- `public/icons/icon-192.png`
- `public/icons/icon-512.png`

**Icon design:** Dark background (#0f0f0f) with a simple white "T" or a minimal chain/tether symbol in white. Keep it simple — it just needs to look clean on a home screen.

Generate the icons using any of these methods:
1. Use a free PWA icon generator at https://favicon.io or https://realfavicongenerator.net
2. Create a simple SVG and export at both sizes
3. Use a solid dark square with white text "T" — even this works fine for personal use

The icons must exist at the correct paths or the PWA install will fail.

---

### M5-T3: Test PWA install on phone browser

Before deploying, test locally on your phone:

1. Run `npm run dev` on your laptop
2. Find your laptop's local IP address:
   - Windows: run `ipconfig` in terminal, look for IPv4 address (e.g. 192.168.1.5)
3. On your phone browser, go to `http://192.168.1.5:5173` (your laptop's IP + Vite port)
   - Note: both devices must be on the same WiFi network
4. On Android Chrome: tap the three-dot menu → "Add to Home Screen"
   On iPhone Safari: tap Share → "Add to Home Screen"
5. Launch from home screen — confirm it opens fullscreen with no browser bar

If the install prompt doesn't appear, check:
- Icons exist at correct paths
- vite.config.js is saved correctly
- Run `npm run build` and check for errors first

---

### M5-T4: Test PWA install on laptop browser

1. Run `npm run build` then `npm run preview`
2. Open `http://localhost:4173` in Chrome
3. Look for the install icon in the address bar (a small monitor/download icon)
4. Click it → "Install Tether"
5. Confirm it opens as a standalone window with no browser chrome

If the install icon doesn't appear in Chrome, open DevTools → Application → Manifest and check for errors.

---

### M5-T5: Push to GitHub and deploy on Vercel

**Push latest code to GitHub:**
```bash
git add .
git commit -m "[M5] PWA config and icons complete"
git push origin main
```

**Connect to Vercel:**
1. Go to https://vercel.com and sign in with GitHub
2. Click "Add New Project"
3. Import the `tether` repository from GitHub
4. Vercel auto-detects Vite — default settings are correct:
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
5. Click Deploy
6. Wait for build to complete (~1-2 minutes)
7. Vercel gives you a live URL like `tether-chi.vercel.app`

**Custom domain (optional):** Vercel lets you set a custom subdomain for free e.g. `tether.vercel.app` — do this in Project Settings → Domains.

---

### M5-T6: Smoke test the deployed URL

Once Vercel deploy is complete, test everything on the live URL:

**On laptop:**
- [ ] URL loads correctly
- [ ] Dark background appears
- [ ] All five nav items work
- [ ] Add a task — saves and persists on refresh
- [ ] PWA install prompt appears in Chrome address bar
- [ ] Install and launch as standalone app

**On phone:**
- [ ] URL loads correctly on mobile browser
- [ ] Layout looks correct (mobile proportions)
- [ ] All five screens work
- [ ] Add to Home Screen works
- [ ] Launches fullscreen from home screen with no browser bar
- [ ] Add a task on phone — persists after closing and reopening

**Important note on localStorage across devices:**
Data saved on your phone will NOT appear on your laptop and vice versa. This is expected in V1 — localStorage is per-device. Cross-device sync is V2.

---

## Verification Checklist

Before marking M5 complete:
- [ ] `npm run build` completes with no errors
- [ ] Vercel deployment is live and accessible
- [ ] App installs on phone home screen
- [ ] App installs on laptop as standalone window
- [ ] App works offline after first load (on phone)
- [ ] All five screens functional on deployed URL

---

## Commit Message Format

```
[M5-T1] Install and configure vite-plugin-pwa
[M5-T2] Add PWA icons at public/icons/
[M5-T3] Verify PWA install on phone — local test
[M5-T4] Verify PWA install on laptop — local test
[M5-T5] Deploy to Vercel via GitHub
[M5-T6] Smoke test deployed URL on phone and laptop
[M5] Tether v1 shipped — PWA live on Vercel
```

---

## After M5

Tether v1 is done. What comes next:

1. Use it daily for 1-2 weeks
2. Note every friction point and missing thing you feel while using it
3. Come back and we plan V2 based on real usage, not assumptions

The V2 backlog is already documented in TETHER_VISION.md. Nothing is forgotten.
