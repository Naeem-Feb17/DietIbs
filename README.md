# Stillwell

Stillwell creates a daily IBS-oriented routine around meals, workouts, hydration, and habits. The sample day opens with editable timings and nutrition targets, five shake recipes, meal and symptom logging, and a flare-up mode.

## Run the app

Requires Node.js 24 or newer.

```sh
npm ci
npm run build
npm start
```

The server listens on port 3000 and serves the client and the notification API from the same origin. Use `npm run dev` for development.

## Device push

In Settings, choose **Enable device reminders**, then send a test notification. On iPhone and iPad, use Safari’s **Add to Home Screen** and open Stillwell from the installed icon. Browser and OS notification settings control whether alerts are displayed.

For a persistent installation, run the Node server continuously behind HTTPS. Set `STILLWELL_ORIGIN` to the public origin without a trailing slash, and set `STILLWELL_VAPID_SUBJECT` to an operator contact using an HTTPS URL or a mailto address. Mount writable persistent storage at `STILLWELL_DATA_DIR` (defaults to `.stillwell`). The push database retains VAPID keys across restarts. Keep one scheduler process per database and your provider's outbound HTTPS access to browser push services enabled. The client uses the browser’s time zone, which syncs when the app is open.

IndexedDB holds food, nutrition, and symptom data on the device. The server stores opt-in subscriptions, routine timings, completed reminder slots, and delivery records. Notification text is generic. Maintain the same public origin to keep existing browser storage and push subscriptions.

## Checks

```sh
npm test
npm run test:browser
```

The browser checks target `http://localhost:3000`. Override that with `STILLWELL_TEST_URL`, and set `CHROMIUM_PATH` if Chromium is installed elsewhere.
