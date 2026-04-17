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
