# Stillwell

Stillwell helps people with irritable bowel syndrome (IBS) plan meals for gradual weight gain. It schedules food and water breaks around sleep and workouts, tracks calories and protein, and lets you record how you felt after eating.

**[Download Stillwell 1.0.0 for Android (APK, 1.5 MB)](https://raw.githubusercontent.com/Naeem-Feb17/DietIbs/main/downloads/Stillwell-1.0.0.apk)** · [SHA-256 checksum](downloads/Stillwell-1.0.0.apk.sha256)

Open the signed APK on Android 8.0 or later with an up-to-date Android System WebView. For future updates, install over the existing app to keep your local logs.

![Desktop timeline with three logged meals, nutrition progress, a gut check-in, and a pre-workout snack due in 15 minutes](docs/screenshots/timeline.png)

## Plan your day

1. **Set your routine.** In **Settings**, choose wake-up time, bedtime, and nutrition targets. Add a workout time and duration if you plan to train.
2. **Follow the timeline.** The sample schedule starts breakfast 30 minutes after waking and spaces regular meals and shakes 3 hours 15 minutes apart. When there’s room, Stillwell adds a snack 75 minutes before training. Otherwise, it looks for a recovery meal after the workout.
3. **Check in after eating.** Choose **Log meal** or **Log shake**, then **All Good**, **Bloating**, or **Cramps**. Filter your check-in history by meal to compare days and workout timing.
4. **Adjust for a flare.** Turn on **Flare-up mode** for gentler suggestions and a pause on nutrition targets. Logged meals stay in place, the day counts toward your streak, and usual targets return on the next routine day.

## Recipes and guides

<p align="center">
  <a href="docs/screenshots/recipes.png"><img src="docs/screenshots/recipes.png" width="32%" alt="Saved recipes on mobile with filters for meals, shakes, and snacks"></a>
  <a href="docs/screenshots/shake.png"><img src="docs/screenshots/shake.png" width="32%" alt="Strawberry Chia shake with measured ingredients, nutrition, steps, and an IBS prep tip"></a>
  <a href="docs/screenshots/flare.png"><img src="docs/screenshots/flare.png" width="32%" alt="Flare-up mode with a gentle snack scheduled and daily targets paused"></a>
</p>

- **Shake menu** offers five shakes with measured portions, estimated nutrition, and preparation tips. Pick one for today’s shake slot when available.
- **Saved recipes** includes 21 more meals, snacks, and shakes. Tap a picture to open the recipe. The grocery list and food references include shopping links, a sample meal plan, and estimated costs.
- **Do’s & Don’ts** combines a daily habit checklist with meal, sleep, and movement guides.
- **Skin care** covers morning and evening routines, budget alternatives, and grooming.

The screenshots use sample data. Nutrition values are estimates, and some saved recipes contain common IBS triggers. Choose ingredients and portions you tolerate.

## Choose a version

| Version | How to use it | Reminders |
| --- | --- | --- |
| PC or mobile browser | Deploy the static site to Vercel and open its HTTPS address | In the timeline |
| Android 8.0 or later | Install the signed APK with an up-to-date Android System WebView | In the timeline |
| Self-hosted Node server | Run the app with persistent storage and HTTPS | Timeline and optional Web Push |

All three versions include the recipes, meal logs, check-ins, and guides. History stays in the browser or Android app where you enter it. Changing the website address, clearing app data, or uninstalling the APK can leave you without access to earlier logs.

### Deploy to Vercel

1. Sign in to [Vercel](https://vercel.com/new) and import the existing `Naeem-Feb17/DietIbs` GitHub repository.
2. Keep the root directory at the repository root, use Node.js 24.x, and choose **Deploy**. [vercel.json](vercel.json) selects Vite, runs `npm run build:static`, and publishes `dist-static`.
3. Open the production URL. With the GitHub integration enabled, pushes to the production branch (`main`) trigger new deployments.

The static build needs no secrets. Netlify and Cloudflare Pages can also serve it with the same build command and output directory. For a local preview after `npm ci`, run `npm run build:static` and then `npx vite preview --outDir dist-static`.

### Build the Android APK

The Android app bundles the static build, including all recipe images and fonts. The core app works offline. Shopping and reference links open in the system browser and need a connection.

On Linux, install Node.js 24+, Bash, zip, a JDK (17 or 21), Android SDK Platform 36, and Android SDK Build Tools 36.0.0. Set `ANDROID_HOME` to the Android SDK directory. From the repository root, run

```sh
npm ci
npm run build:apk
```

Transfer `android/build/Stillwell.apk` to your phone and tap the file to install it. If Android asks, allow installation only from the trusted app you used to open the APK. You can revoke that permission afterward.

The first build creates a signing key and a password file under `~/.local/share/stillwell/signing`. Set `STILLWELL_SIGNING_DIR` to use another private directory outside the repository. Back up both files securely. For in-place updates, reuse the signing identity, increase `android:versionCode` in [AndroidManifest.xml](android/AndroidManifest.xml), and rebuild. A web deployment does not update an installed APK.

## Run locally

Use **Node.js 24 or newer** and npm. Install dependencies, build the app, and start the server from the repository root.

```sh
npm ci
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). For development, run `npm run dev` after installing dependencies. Express serves the React client and the notification API on the same port. Vite handles development and production builds.

## Data and device reminders

Stillwell stores meal logs, gut check-ins, nutrition targets, and preferences in the browser’s IndexedDB. Clearing site data removes local history. Use the same browser and site address to keep access to it.

On the Node version, open **Settings → Enable device reminders**, allow notifications, then choose **Send test notification**. On iPhone or iPad, first use Safari’s **Share → Add to Home Screen** and launch Stillwell from the new icon. Browser and operating system settings control notification delivery.

With reminders enabled, the server stores the push subscription, schedule, time zone, completed reminder slots, and delivery records in SQLite. Notification text is generic. Open the app after changing time zones to sync the schedule.

### Hosting reminders

Keep the Node server running behind HTTPS with outbound HTTPS access to browser push services. Run one scheduler process per database. Stillwell generates its VAPID keys on first use and keeps them in the database.

| Environment variable | Purpose |
| --- | --- |
| `STILLWELL_ORIGIN` | Public HTTPS origin without a trailing slash |
| `STILLWELL_VAPID_SUBJECT` | Operator contact as a `mailto:` address or HTTPS URL |
| `STILLWELL_DATA_DIR` | Writable, persistent directory for `push.sqlite` and its keys. Defaults to `.stillwell` |
| `HOST` and `PORT` | Listen address and port. Defaults are `0.0.0.0` and `3000` |

## Tests

Run `npm test` for scheduling, reminder, and push delivery checks.

With the app running and Chromium installed, run `npm run test:browser` in a second terminal. It checks the desktop and mobile layouts, recipe images, logging, persistence, and a simulated push notification. Set `STILLWELL_TEST_URL` to change the default address of `http://localhost:3000` or `CHROMIUM_PATH` to change the default executable at `/usr/bin/chromium`.

To check the static build separately, run `STILLWELL_STATIC=1 STILLWELL_TEST_URL=http://localhost:4173 node tests/browser.mjs` against the local Vite preview. Adjust the port if needed.
