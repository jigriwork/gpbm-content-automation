# GPBM Content Automation

Local, AI-first video generation workspace for a faceless YouTube pipeline using **Remotion + TypeScript + npm**.

## Tech stack

- Node.js + npm
- Remotion (programmatic local video rendering)
- TypeScript
- FFmpeg-ready local environment

## Quick start

```bash
npm install
npm run dev
```

Open Remotion Studio and preview composition: **DemoStory**.

## Render commands

```bash
# Full demo MP4
npm run render

# Quick short render for testing
npm run render:quick
```

Outputs are written to `exports/`.

## JSON input workflow (no TypeScript edits needed)

Story input is read from:

`config/input.json`

Expected shape:

```json
{
  "title": "string",
  "audio": {
    "enabled": false,
    "narrationFile": "audio/narration.mp3"
  },
  "scenes": [
    {
      "topLabel": "optional",
      "headline": "string",
      "body": "optional",
      "emphasis": "optional",
      "imagePrompt": "optional - prompt used to generate scene image",
      "imageFile": "optional - e.g. images/scene-01.jpg (must exist under public/)",
      "emotion": "normal | sad | tense | hopeful",
      "layout": "cinematic-center | subtitle-bottom | split-emphasis",
      "duration": 120,
      "backgroundStyle": "midnight | ember | ocean | violet | warm-shadow",
      "textStyle": "cinematic | glow | minimal | premium"
    }
  ]
}
```

Backward compatibility: legacy `text` field is still accepted and auto-mapped to `headline`.

### How to replace input
1. Open `config/input.json`
2. Replace title + scenes with your AI-generated content
3. Save file

### Narration setup (optional)
1. Write/edit voice script in: `config/voice.txt`
2. Generate voice + subtitles:
   - `npm run generate:voice`
3. This generates:
   - `public/audio/narration.mp3` (or `public/audio/narration.wav` fallback)
   - `public/subtitles.srt`
4. Script also auto-enables narration in `config/input.json`.

If narration is enabled but the file is missing, you get a clear validation error before render.

### How to render
```bash
# Quick check
npm run render:story:quick

# Full story render
npm run render:story
```

If JSON is missing/invalid, commands will stop with a clear validation error.

## Add AI-generated scene visuals (recommended)

1. Auto-generate scene images from `imagePrompt`:

```bash
npm run generate:images
```

2. Or manually generate images from your preferred tool and save into `public/images/`.
3. In `config/input.json`, set each scene:

```json
{
  "headline": "...",
  "imagePrompt": "Cinematic night shot of Nalanda library burning, historical realism, moody lighting",
  "imageFile": "images/scene-01.jpg",
  "emotion": "tense",
  "layout": "cinematic-center",
  "duration": 351
}
```

4. Run:

```bash
npm run prepare:story-input
npm run generate:images
npm run generate:voice
npm run render:story
```

If an `imageFile` path is wrong or missing, validation will fail with a clear error.

## Human-like voice (important)

For truly human-like narration, set either:
- `ELEVENLABS_API_KEY` (+ optional `ELEVENLABS_VOICE_ID`)

Without API credentials, the project falls back to Windows placeholder TTS (robotic). This is expected.

## Full automation flow

`GPT story/script -> config/voice.txt -> npm run generate:voice -> narration.mp3 + subtitles.srt -> npm run render:story -> exports/story-video.mp4`

## Project structure

```text
src/
  compositions/
  scenes/
  components/
  utils/
  styles/
config/
prompts/
scripts/
public/
exports/
docs/
```

## Important docs

- `PROJECT_RULES.md` → project operating rules
- `SETUP_STATUS.md` → setup/change log
- `docs/future-roadmap.md` → planned automation modules
- `prompts/*.md` → reusable templates for future AI content jobs
