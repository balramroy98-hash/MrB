# 🐻 MrB — Play & Learn World (For 3-Year-Olds)

**MrB** is a 100% mobile-responsive, voice-first, Montessori-inspired early-learning web app designed specifically for 3-year-olds (with adaptive tiers for ages 2–3, 3–4, and 4–5).

## Highlights
- **8 Interactive Play Worlds:** Counting Meadow, Rainbow Paintbox, Shape Builders (Tap + Drag-and-Drop), Letter Safari (Phonics), Finger Trace Studio (HTML5 Canvas), Pattern Train, Kindness & Feelings, and Memory Garden.
- **2 Creative Playgrounds:** Interactive **Sticker World** (36 collectible talking stickers across 4 scenes) and **MrB Music Box** (8-bar rainbow xylophone with guided play-along songs).
- **Indian Female Voiceover (`en-IN`):** Studio-warm 96 kbps Neural Indian Female voice (`Neerja Expressive`, `Neerja Classic`, `Swara`) when run locally or deployed on Vercel (`/api/tts`), with automatic offline browser `en-IN` female fallback on static hosts like GitHub Pages.
- **Toddler-Proof Parent Corner:** Protected by a quick math gate with Child Profile, Age Tier, Calm/Bedtime Mode, Daily Screen-Time Wind-Down Timer, Voice Picker, and 8-Domain Progress Tracking.

## Run Locally
```bash
npm install
npm run dev
```

## Deploy Live
- **GitHub Pages:** Automatically builds and deploys on every push to `main` via `.github/workflows/deploy.yml`.
- **Vercel (for online 96 kbps Neural Indian Female voice on phones):** Import this GitHub repository in [Vercel](https://vercel.com/new) — `api/tts.ts` and `vercel.json` are already configured!
