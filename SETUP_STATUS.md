# SETUP_STATUS

## 2026-04-17

### Phase 1 - Environment check
- Verified Windows, Node.js, npm, and git availability.
- Installed FFmpeg via winget (system-level).

### Phase 2 - Bootstrap
- Initialized Remotion project in current folder.
- Chosen minimal starter path and TypeScript setup.
- Installed npm dependencies.

### Phase 3 - Structure
- Added clean folders for source organization, config, prompts, scripts, exports, and docs.
- Added `.env.example` and updated `.gitignore` for local outputs/secrets.

### Phase 4 - Rules
- Added `PROJECT_RULES.md` with mandatory content and coding rules.

### Phase 6 - Demo composition
- Implemented `DemoStory` composition with title card, subtitle, animated motion, and clean gradient background.
- Added render scripts in `package.json`.

### Notes
- FFmpeg command is not yet visible in this already-open terminal session. A new terminal session should pick up PATH changes.

## 2026-04-17 (Phase 2 - Story Engine)

### Story video system
- Added `src/compositions/StoryVideo.tsx` to render structured story input (`title` + `scenes[]`).
- Wired sequential scene playback using `<Sequence>`.

### Reusable scene component
- Added `src/components/Scene.tsx` with:
  - centered cinematic text
  - smooth fade in/out
  - optional gradient backgrounds
  - emotion-based styling (`normal`, `sad`, `tense`)
  - responsive typography

### Sample structured data
- Added `src/data/sampleStory.ts` with six scenes:
  - hook
  - setup
  - conflict
  - emotional peak
  - lesson
  - closing reflection

### Render scripts
- Added `render:story` and `render:story:quick` scripts.
- Story export target: `exports/story-video.mp4`.

### JSON loader system
- Added `config/input.json` as the editable story source.
- Added `scripts/load-story-input.cjs` to validate and load JSON.
- Auto-generates `src/data/storyInput.generated.ts` before dev/build/render.
- Added clear validation errors for missing/invalid JSON.

## 2026-04-17 (Faceless cinematic engine upgrade)

### Architecture upgrade
- Added layered scene architecture:
  - animated cinematic background
  - vignette + grain/depth overlay
  - richer text hierarchy layer

### Scene upgrade
- Upgraded `Scene` to support:
  - `cinematic-center`
  - `subtitle-bottom`
  - `split-emphasis`
- Added fields per scene:
  - `topLabel`, `headline`, `body`, `emphasis`
  - `emotion`, `layout`, `duration`, `backgroundStyle`, `textStyle`
- Added smoother transitions:
  - fade
  - slight upward motion
  - subtle zoom
  - staggered text reveal

### Audio support (narration only)
- Added optional full-composition narration wiring.
- Added `public/audio/.gitkeep` placeholder.
- Added loader validation for missing narration file when audio is enabled.

### Quality and structure
- Added reusable helpers:
  - `src/components/SafeArea.tsx`
  - `src/components/CinematicBackground.tsx`
- Added professional ending card and improved title chip styling.

### Input schema upgrade
- Upgraded `config/input.json` to rich format with `audio` + new scene schema.
- Kept backward compatibility: legacy `text` still accepted and mapped to `headline`.

## 2026-04-17 (Auto voice + subtitle)

- Added `scripts/generate-voice.cjs`.
- Reads voice script from `config/voice.txt`.
- Generates narration audio at `public/audio/narration.mp3` (ElevenLabs if API key exists, otherwise Windows placeholder TTS + FFmpeg).
- Generates subtitles from the same script:
  - `public/subtitles.srt`
  - `src/data/subtitles.generated.ts` (for Remotion overlay)
- Added subtitle overlay layer in video composition.
- Added npm command: `npm run generate:voice`.
- Error handling:
  - missing script -> hard fail
  - audio generation failure -> hard fail
  - subtitle failure -> fallback subtitle file/data
  - ffmpeg missing -> WAV narration fallback (`audio/narration.wav`)
