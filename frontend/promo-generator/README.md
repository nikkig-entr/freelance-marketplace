# Automated Multi-Language Video Factory

Generates 10 promotional videos (5 hooks × 2 languages) for Freelance Marketplace.

## Quick Start

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install chromium

# Install edge-tts (Python)
pip install edge-tts

# Generate all 10 videos (single command!)
npm run generate:videos
```

## Output Structure

```
/promo-generator/
├── output/
│   ├── en/
│   │   ├── video-1.mp4  # Hook 1 (English)
│   │   ├── video-2.mp4  # Hook 2 (English)
│   │   ├── video-3.mp4  # Hook 3 (English)
│   │   ├── video-4.mp4  # Hook 4 (English)
│   │   └── video-5.mp4  # Hook 5 (English)
│   └── ru/
│       ├── video-1.mp4  # Hook 1 (Russian)
│       ├── video-2.mp4  # Hook 2 (Russian)
│       ├── video-3.mp4  # Hook 3 (Russian)
│       ├── video-4.mp4  # Hook 4 (Russian)
│       └── video-5.mp4  # Hook 5 (Russian)
├── assets/
│   ├── clips/           # Recorded UI scenes (webm)
│   │   ├── hero-scroll.webm
│   │   ├── projects-browse.webm
│   │   ├── talent-browse.webm
│   │   └── pro-activation.webm
│   └── audio/
│       ├── en/          # English voiceovers + timestamps
│       │   ├── script-1.mp3
│       │   ├── script-1.json
│       │   └── ...
│       └── ru/          # Russian voiceovers + timestamps
└── src/                 # Source code
```

## Individual Commands

```bash
# Record UI scenes only (requires running dev server at localhost:3000)
npm run record:scenes

# Generate audio for both languages
npm run generate:audio

# Compose final videos from clips + audio
npm run compose:video

# Clean all generated files
npm run clean
```

## Options

```bash
# Run only specific phase
npm run generate:videos -- --only=record   # Only record scenes
npm run generate:videos -- --only=audio    # Only generate audio
npm run generate:videos -- --only=compose  # Only compose videos

# Skip phases
npm run generate:videos -- --skip-recording
npm run generate:videos -- --skip-audio
npm run generate:videos -- --skip-compose

# Language filter
npm run generate:videos -- --lang=en       # English only
npm run generate:videos -- --lang=ru       # Russian only

# Headed mode (see browser)
npm run generate:videos -- --headed

# Use FFmpeg instead of Remotion (faster)
npm run generate:videos -- --no-remotion

# Concurrency for composition
npm run generate:videos -- --concurrency=4
```

## Video Specifications

| Property | Value |
|----------|-------|
| Resolution | 1080×1920 (9:16 vertical) |
| Frame Rate | 30 FPS |
| Codec | H.264 (MP4) |
| Audio | AAC 192kbps |
| Duration | ~27-30 seconds per video |

## Scene Breakdown

1. **Hero Scroll** (5s) - 3D hero with cinematic scroll
2. **Projects Browse** (6s) - Vertical scroll through project cards
3. **Talent Browse** (7s) - Horizontal carousel of talent profiles
4. **Pro Activation** (10s) - PRO upgrade page with countdown & benefits

## Audio Configuration

| Language | Voice | Engine |
|----------|-------|--------|
| English | `en-US-AndrewNeural` | Edge TTS |
| Russian | `ru-RU-DmitryNeural` | Edge TTS |

Each script generates word-level timestamps for kinetic subtitle synchronization.

## Hook Scripts (5 variations per language)

Each hook targets a different angle:
1. **Value-focused** - Zero fees, fast hiring
2. **Specific example** - $75/hr React developer
3. **Comparison** - "Most platforms take 20%, we take 0%"
4. **Social proof** - "Hired 3 engineers in 48 hours"
5. **Direct/CTA** - "Stop scrolling Upwork"

## Requirements

- Node.js 18+
- FFmpeg (system)
- Python 3.8+ with pip
- Playwright Chromium (auto-installed)

## Architecture

```
record-scenes.ts     → Playwright records 4 UI scenes @ 1080x1920
       ↓
generate-audio.ts    → edge-tts generates EN/RU audio + word timestamps
       ↓
compose-video.ts     → Remotion/FFmpeg combines clips + kinetic subtitles + CTA
       ↓
output/{en,ru}/      → 10 final MP4 videos
```

## Troubleshooting

**Playwright browser not found:**
```bash
npx playwright install chromium
```

**edge-tts not found:**
```bash
pip install edge-tts
```

**FFmpeg not found:**
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
apt-get install ffmpeg

# Windows
# Download from ffmpeg.org
```

**Out of memory during render:**
```bash
# Reduce concurrency
npm run generate:videos -- --concurrency=1
```

## Customization

### Add New Hooks
Edit `src/scenes/types.ts` → `HOOK_SCRIPTS`

### Modify Scenes
Edit scene components in `src/scenes/`:
- `hero-scroll.tsx`
- `projects-browse.tsx`
- `talent-browse.tsx`
- `pro-activation.tsx`

### Adjust Timing
Modify `VIDEO_CONFIG` and `SCENE_COMPONENTS` in `src/compose-video.ts`

### Change Subtitle Style
Modify `KineticWord` component in `src/compose-video.ts`

## License

MIT