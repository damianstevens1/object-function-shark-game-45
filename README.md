# Object Function Shark Game

A mobile-first preschool flashcard game that teaches object functions with three large answer cards, friendly shark feedback, local audio fallbacks, and optional reward videos.

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The static build is written to `dist/`.

## Netlify Deployment

Deploy from the project root. Netlify should use:

- Build command: `npm run build`
- Publish directory: `dist`

The included `netlify.toml` sets those values and adds the SPA redirect so the preview opens directly to the game.

## Media

Object images live in `public/assets/images/`. Question audio files can be added as:

```text
public/assets/audio/q01.mp3
public/assets/audio/q02.mp3
...
public/assets/audio/q15.mp3
```

If an MP3 is missing, the app uses the browser's best available speech synthesis voice at a slower preschool-friendly rate.

Optional reward videos live in `public/assets/videos/` and are referenced by each question as `/assets/videos/[answer-id].mp4`.

Reward video review should prioritize clear toddler learning. Target 4-6 seconds, accept 3-8 seconds when the object and function are clear, and trim only unnecessary dead time before or after the action. See `docs/video-quality-standard.md`.

## Generate Reward Videos

Set `XAI_API_KEY` locally. Never put it in frontend code.

```bash
cp .env.example .env
npm run generate:videos
npm run generate:videos:force
```

The script reads `src/data/questions.ts`, sends each correct-answer image plus an action prompt to the xAI Imagine video API, polls for completion, and saves MP4 files into `public/assets/video-candidates/` by default. Use `npm run generate:videos:publish` only for approved clips.
