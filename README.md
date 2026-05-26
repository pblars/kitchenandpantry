# The Family Table — deployment guide

A warm, whole-food weekly meal planner: plan the week, build the grocery list,
keep a recipe library, generate ideas with AI, and print a beautiful "Menu."

This folder is a complete, self-contained website. It needs **no build step** —
it's static files plus one small serverless function that keeps your AI key secret.

---

## What's in here

- `index.html` — the page shell (loads React + compiles the app in the browser).
- `app.jsx` — the whole app. Data is saved in the browser (per device).
- `netlify/functions/claude.js` — a tiny secure relay to the AI, so your API
  key is never exposed in the browser.
- `netlify.toml`, `package.json` — hosting config.

> Note: `app.jsx` is generated from the master `MealPlanner.jsx` by
> `../build-deploy.js`. If the app changes, re-run that script to refresh it.

---

## Step 1 — Get an Anthropic API key (for the AI features)

The AI features (Plan my week, Ideas, recipe import, "Surprise me") call Claude.
You need your own key. The planning, grocery list, recipes, and printing all work
**without** AI — the key only powers the generate/import features.

1. Go to **console.anthropic.com** and sign up (or sign in).
2. Open **Billing** and add a payment method, then add a small starting credit
   (even $5 lasts a long time for family use — each generation is ~1–2 cents).
3. **Set a monthly spend limit** while you're there (Billing → Limits) so it can
   never surprise you. $5–$10 is plenty.
4. Go to **API Keys → Create Key**. Copy the key (starts with `sk-ant-`).
   You won't be able to see it again, so keep it somewhere safe for a minute.

You'll paste this into the host in Step 2 — **never** into the code.

---

## Step 2 — Put it online with Netlify (free)

Netlify is the simplest host for this: free, supports the secure function, and
you can drag-and-drop. (Vercel works too, but the function is written for Netlify.)

### Option A — drag and drop (no tools)

1. Sign up at **netlify.com**.
2. Zip this folder (or use the provided `family-table-deploy.zip`).
3. In Netlify, go to **Add new site → Deploy manually** and drop the folder/zip in.
4. Once it deploys, open **Site settings → Environment variables → Add a variable**:
   - Key: `ANTHROPIC_API_KEY`
   - Value: the `sk-ant-...` key from Step 1
5. **Re-deploy** (Deploys → Trigger deploy) so the function picks up the key.
6. Open your site URL. You can rename it under **Site settings → Change site name**
   (e.g. `the-family-table.netlify.app`), or add a custom domain later.

### Option B — connect a Git repo (auto-deploys on every change)

1. Put this folder in a GitHub repo.
2. In Netlify: **Add new site → Import an existing project** → pick the repo.
3. Build command: leave blank. Publish directory: `.`
4. Add the `ANTHROPIC_API_KEY` environment variable as in Option A, step 4, then deploy.

---

## Step 3 — Use it on her phone

Open the site in Safari/Chrome on the phone, then **Add to Home Screen**. It opens
full-screen like an app. The grocery **Share** button uses the phone's normal share
sheet to text you the list.

---

## Backing up data (important)

Data lives in the browser on each device. Two buttons at the bottom of the app:

- **Back up** — downloads a `.json` file with everything (plans, library, grocery,
  settings). Do this now and then, and before switching phones or clearing the browser.
- **Restore** — load a backup file onto any device to bring the data over.

This manual backup is the safety net until the optional cloud-sync phase is built
(which would make data automatic across devices and enable a live shared list).

---

## Costs, honestly

- **Hosting:** free on Netlify's tier.
- **AI:** your Anthropic usage — realistically a few dollars a month for a family,
  often less. The spend limit you set in Step 1 caps it. Non-AI features cost nothing.

## Troubleshooting

- *AI features error out:* the `ANTHROPIC_API_KEY` isn't set, or you didn't re-deploy
  after adding it. Check Site settings → Environment variables, then trigger a deploy.
- *"Server is missing ANTHROPIC_API_KEY":* same fix — set the variable and redeploy.
- *App is blank for a second on load:* normal — it compiles in the browser on first paint.
- *Data disappeared:* the browser data was cleared, or it's a different browser/device.
  Restore from your latest backup file.
