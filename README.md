# Stillwell

Stillwell helps people with irritable bowel syndrome (IBS) plan meals for gradual weight gain. It schedules food and water breaks around sleep and workouts, tracks calories and protein, and lets you record how you felt after eating.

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

To receive reminders, open **Settings → Enable device reminders**, allow notifications, then choose **Send test notification**. On iPhone or iPad, first use Safari’s **Share → Add to Home Screen** and launch Stillwell from the new icon. Browser and operating system settings control notification delivery.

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
