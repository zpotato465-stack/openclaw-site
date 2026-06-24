# 🥗 SnapCal — Free Photo Calorie Tracker

A free, installable calorie-tracking app that runs entirely in the browser
(a Progressive Web App). No server, no accounts, no API keys, no cost.

## Features

- **Daily calorie goal** calculated from your body stats and goal (lose /
  maintain / gain) using the Mifflin–St Jeor equation × activity level.
- **Photo food detection** — snap a photo and the food is identified
  **on your device** using a free AI model (TensorFlow.js MobileNet). Your
  photo never leaves your phone.
- **Barcode scanning** — scan a packaged product's barcode and its calories
  are pulled from the free **Open Food Facts** database (no API key).
- **Manual search** over a built-in food database.
- **Daily log + progress ring** with rough macro targets.
- **7-day history chart** to see your trend at a glance.
- **English + العربية (Arabic)** with full right-to-left layout. The app
  auto-picks Arabic if that's your phone's language; switch anytime in
  onboarding or Settings.
- **Works offline** and **installs to your home screen** like a native app.

## How to use it on your iPhone (free)

1. Open the app's URL in **Safari** (once it's published — see below).
2. Tap the **Share** button → **Add to Home Screen**.
3. Launch it from the home-screen icon. It runs full-screen like a real app.

On Android, Chrome shows an "Install app" prompt automatically.

## Publishing for free (GitHub Pages)

This folder is part of a GitHub Pages site. Once the branch is merged and
Pages is enabled, the app is live at:

```
https://<your-username>.github.io/openclaw-site/app/
```

That URL is shareable and installable by anyone — completely free.

### Enabling GitHub Pages (one-time)

In the repo: **Settings → Pages → Build and deployment → Source: Deploy from a
branch → Branch: `main` / `/ (root)` → Save.** Wait ~1 minute and the site goes
live at the URL above.

## Using your own custom domain (optional, later)

GitHub Pages supports a custom domain for free (you only pay for the domain
itself, ~$10/year from any registrar). Once you own e.g. `myapp.com`:

1. Add a file named `CNAME` at the repo root containing just `myapp.com`.
2. At your registrar, point DNS at GitHub Pages:
   - Four `A` records for the apex domain → `185.199.108.153`,
     `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - or a `CNAME` record for `www` → `<your-username>.github.io`
3. In **Settings → Pages**, enter the domain and tick **Enforce HTTPS**.

HTTPS and hosting stay free.

## Putting it on the Apple App Store (later)

The App Store requires an **Apple Developer account ($99/year)** and a Mac —
that part is not free, and it's Apple's fee, not the app's. When you're ready,
this same code wraps into a native app for free with **Capacitor**:

```bash
npm create @capacitor/app
# copy the files from this /app folder into the web assets dir
npx cap add ios
npx cap open ios   # opens Xcode to build & submit
```

Capacitor gives you native camera access and an App Store–ready iOS project
around the existing web app, so you don't rewrite anything.

## Notes / accuracy

- Calorie figures are **estimates** for common serving sizes — good for
  day-to-day tracking, not medical precision.
- Photo detection recognises common foods well; for packaged or unusual items
  use manual search. (A future upgrade could add barcode scanning via the free
  Open Food Facts database.)
- This is general wellness info, **not medical advice**.
