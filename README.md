# Garage — setup

Two deployments from one repo:
- **GitHub Pages** serves `index.html` (the actual app you see).
- **Vercel** serves `/api/*` (the three functions that hold your API keys — GitHub Pages can't do this, it's static-only).

Total cost: $0 on free tiers for anything but heavy daily use.

---

## 1. Push this folder to GitHub

```bash
cd garage-app
git init
git add .
git commit -m "Garage smart hub"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/garage.git
git push -u origin main
```

## 2. Turn on GitHub Pages

Repo → **Settings → Pages** → Source: `Deploy from a branch` → Branch: `main`, folder `/ (root)` → Save.

Your app will be live at `https://YOUR_USERNAME.github.io/garage/` in a minute or two.

## 3. Deploy the backend to Vercel

1. Go to [vercel.com](https://vercel.com), sign in with GitHub, **Add New → Project**, pick the same repo.
2. Vercel will auto-detect the `/api` folder as serverless functions. No build settings needed — just click **Deploy**.
3. Once deployed, copy your project URL, e.g. `https://garage-xyz.vercel.app`.

### Add your API keys (Vercel → Project → Settings → Environment Variables)

| Variable | Where to get it |
|---|---|
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) → API Keys |
| `ELEVENLABS_API_KEY` | [elevenlabs.io](https://elevenlabs.io) → Profile → API Keys |
| `ELEVENLABS_VOICE_ID` *(optional)* | ElevenLabs → Voice Library → pick a voice → copy its Voice ID. Leave unset to use the default stock voice. |
| `YOUTUBE_API_KEY` | [console.cloud.google.com](https://console.cloud.google.com) → new project → enable **YouTube Data API v3** → Credentials → API Key |

After adding variables, **redeploy** (Vercel → Deployments → ⋯ → Redeploy) so the functions pick them up.

## 4. Point the frontend at your backend

Open `index.html`, find the `CONFIG` block near the top of the `<script>`, and fill in:

```js
const CONFIG = {
  API_BASE: 'https://garage-xyz.vercel.app',   // your Vercel URL, no trailing slash
  GOOGLE_MAPS_KEY: 'YOUR_MAPS_KEY'              // see step 5
};
```

Commit and push — GitHub Pages redeploys automatically.

## 5. Real satellite imagery (optional but easy)

1. [console.cloud.google.com](https://console.cloud.google.com) → same or new project → enable **Maps Static API**.
2. Create an API key, then **restrict it**: Application restrictions → HTTP referrers → add `https://YOUR_USERNAME.github.io/*`. This key is safe to leave in the public HTML because it's locked to your domain — that's why it doesn't need to go through the Vercel proxy.
3. Paste it into `CONFIG.GOOGLE_MAPS_KEY`.

If you skip this, the app falls back to a drawn/procedural aerial view — it still works, just isn't real imagery.

## 6. Lock down CORS (optional, recommended once it's working)

Each file in `/api` currently sets `Access-Control-Allow-Origin: *`. Once you've confirmed everything works, tighten this in all three files to just your Pages domain:

```js
res.setHeader('Access-Control-Allow-Origin', 'https://YOUR_USERNAME.github.io');
```

---

## Running it on the actual garage terminal (kiosk mode)

On the hub PC:

```bash
chromium --kiosk --app=https://YOUR_USERNAME.github.io/garage/
```

This opens the page full-screen with no browser chrome. Set it to launch on boot via your OS's startup apps.

---

## What works with zero setup

The **local features** below run entirely in the browser's storage — no keys, no backend, work offline:

- **Pool log**: *"Garage, log pool pH 7.4 chlorine 3"* → saved. *"Garage, what was my last pool reading?"* → recalls it with a short history.
- **Specs reference**: *"Garage, save spec trolling motor terminal torque 6 Nm"* → saved. *"Garage, what's the spec for trolling motor terminal?"* → instant recall, no API call.
- **Shop inventory**: *"Garage, add 10mm socket to inventory"* → tracked. *"Garage, do I have a 10mm socket?"* → instant answer.

Everything else (open-ended questions, video search) needs `CONFIG.API_BASE` set per step 4.

## Voice

- **Tap the dial** = push-to-talk, one question at a time. This is the default and avoids surprise mic prompts.
- **👂 toggle** = "Hey Garage" always-listening mode, opt-in.
- **🔊/🔇 toggle** = mute spoken responses entirely; the answer card still shows text.
- Spoken output uses ElevenLabs (natural voice) once `ELEVENLABS_API_KEY` is set on Vercel. Without it, it falls back to the browser's built-in voice automatically — no broken state either way.

## Notes on the video library

`api/youtube.js` does a real YouTube Data API search once `YOUTUBE_API_KEY` is set. Without it (or if the call fails), the app falls back to a small curated set of four real, working tutorial videos (torque wrench, LiFePO4 trolling-motor battery install, pool pump priming, brake bleeding) so video requests never come up empty during setup.
