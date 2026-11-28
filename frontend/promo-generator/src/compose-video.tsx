/**
 * Remotion Video Composer
 * Combines UI clips + kinetic Hormozi-style subtitles + beat placeholder + CTA end-screen
 * Output: /promo-generator/output/{en,ru}/video-{1-5}.mp4
 */

import { Composition, renderMedia, selectComposition, getCompositions } from '@remotion/renderer';
import * as React from 'react';
import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { bundle } from '@remotion/bundler';
import { HOOK_SCRIPTS, AudioScript, RenderJob } from './scenes/types';
import { ScriptTimestamps, KineticSubtitle, generateKineticSubtitles, formatTime } from './utils/timestamps';
import { renderFinalVideo, createCtaEndScreen, concatenateClips, mixAudio, getVideoDuration, getAudioDuration } from './utils/ffmpeg-helpers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import scenes dynamically
import { HeroScroll } from './scenes/hero-scroll';
import { ProjectsBrowse } from './scenes/projects-browse';
import { TalentBrowse } from './scenes/talent-browse';
import { ProActivation } from './scenes/pro-activation';

interface VideoCompositionProps {
  language: 'en' | 'ru';
  hookNumber: number;
  script: AudioScript;
  timestamps: ScriptTimestamps;
  clips: string[];
  audioPath: string;
  outputPath: string;
}

const SCENE_COMPONENTS = [
  { id: 'hero', component: HeroScroll, duration: 150 },
  { id: 'projects', component: ProjectsBrowse, duration: 180 },
  { id: 'talent', component: TalentBrowse, duration: 200 },
  { id: 'pro', component: ProActivation, duration: 300 }
];

const VIDEO_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  totalFrames: 830
};

/**
 * Main Remotion Composition Component
 */
const VideoComposition: React.FC<VideoCompositionProps> = ({
  language,
  hookNumber,
  script,
  timestamps,
  clips,
  audioPath
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Calculate which scene is active
  let currentFrame = frame;
  let activeSceneIndex = 0;
  let sceneStartFrame = 0;

  for (let i = 0; i < SCENE_COMPONENTS.length; i++) {
    const sceneDuration = SCENE_COMPONENTS[i].duration;
    if (currentFrame < sceneDuration) {
      activeSceneIndex = i;
      break;
    }
    currentFrame -= sceneDuration;
    sceneStartFrame += sceneDuration;
  }

  const activeScene = SCENE_COMPONENTS[activeSceneIndex];
  const sceneProgress = currentFrame / activeScene.duration;

  // Get kinetic subtitles for current time
  const currentTimeMs = (frame / fps) * 1000;
  const kineticSubtitles = generateKineticSubtitles(timestamps.words, script.emphasisWords);
  const activeSubtitles = kineticSubtitles.filter(
    s => currentTimeMs >= s.start && currentTimeMs <= s.end
  );

  // Render active scene
  const SceneComponent = activeScene.component;
  const sceneProps = {
    width: VIDEO_CONFIG.width,
    height: VIDEO_CONFIG.height,
    startFrame: sceneStartFrame,
    durationInFrames: activeScene.duration,
    scrollProgress: sceneProgress
  };

  return (
    <div style={{ position: 'relative', width: VIDEO_CONFIG.width, height: VIDEO_CONFIG.height }}>
      {/* Scene */}
      <SceneComponent {...sceneProps} />

      {/* Kinetic Subtitles Overlay */}
      <KineticSubtitleOverlay
        subtitles={activeSubtitles}
        currentTime={currentTimeMs}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />

      {/* Beat indicator (placeholder) */}
      <BeatIndicator currentTime={currentTimeMs} bpm={120} />
    </div>
  );
};

/**
 * Kinetic Subtitle Overlay - Hormozi Style
 */
const KineticSubtitleOverlay: React.FC<{
  subtitles: KineticSubtitle[];
  currentTime: number;
  width: number;
  height: number;
}> = ({ subtitles, currentTime, width, height }) => {
  if (subtitles.length === 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '15%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '90%',
        maxWidth: 900,
        pointerEvents: 'none',
        zIndex: 100
      }}
    >
      {subtitles.map((subtitle, index) => (
        <KineticWord
          key={`${subtitle.start}-${index}`}
          subtitle={subtitle}
          currentTime={currentTime}
          index={index}
          total={subtitles.length}
        />
      ))}
    </div>
  );
};

interface KineticWordProps {
  subtitle: KineticSubtitle;
  currentTime: number;
  index: number;
  total: number;
}

const KineticWord: React.FC<KineticWordProps> = ({ subtitle, currentTime, index, total }) => {
  const progress = (currentTime - subtitle.start) / (subtitle.end - subtitle.start);
  const isActive = progress >= 0 && progress <= 1;

  if (!isActive) return null;

  // Animation phases
  const enterProgress = Math.min(progress * 3, 1); // First 33% - enter
  const holdProgress = progress > 0.33 && progress < 0.66 ? 1 : 0; // Middle 33% - hold
  const exitProgress = Math.max((progress - 0.66) * 3, 0); // Last 33% - exit

  // Scale animation
  const scale = subtitle.emphasis
    ? 1 + Math.sin(progress * Math.PI * 2) * 0.15 // Pulse for emphasis
    : interpolate(enterProgress, [0, 1], [0.5, 1]);

  // Opacity
  const opacity = interpolate(progress, [0, 0.1, 0.9, 1], [0, 1, 1, 0]);

  // Position offset for emphasis words
  const yOffset = subtitle.emphasis
    ? Math.sin(progress * Math.PI * 4) * 8
    : 0;

  // Color for emphasis
  const color = subtitle.emphasis
    ? progress < 0.5 ? '#ff0080' : '#00d4ff'
    : 'white';

  // Background highlight for emphasis
  const showHighlight = subtitle.emphasis && progress < 0.8;

  return (
    <div
      style={{
        display: 'inline-block',
        margin: '0 4px',
        transform: `scale(${scale}) translateY(${yOffset}px)`,
        opacity,
        filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))',
        transition: 'transform 0.05s ease-out'
      }}
    >
      {showHighlight && (
        <div
          style={{
            position: 'absolute',
            top: '-10px',
            left: '-8px',
            right: '-8px',
            bottom: '-10px',
            background: 'linear-gradient(135deg, rgba(255,0,128,0.3), rgba(0,212,255,0.3))',
            borderRadius: '12px',
            zIndex: -1,
            filter: 'blur(8px)',
            opacity: 0.6
          }}
        />
      )}
      <span
        style={{
          fontSize: subtitle.emphasis ? 84 : 72,
          fontWeight: 900,
          fontFamily: 'Montserrat, system-ui, sans-serif',
          color,
          textTransform: subtitle.emphasis ? 'uppercase' : 'none',
          letterSpacing: subtitle.emphasis ? '0.05em' : '0',
          WebkitTextStroke: '2px rgba(0,0,0,0.8)',
          paintOrder: 'stroke fill'
        }}
      >
        {subtitle.word}
      </span>
    </div>
  );
};

/**
 * Beat Indicator (placeholder for beat-sync)
 */
const BeatIndicator: React.FC<{ currentTime: number; bpm: number }> = ({ currentTime, bpm }) => {
  const beatInterval = 60000 / bpm; // ms per beat
  const beatPhase = (currentTime % beatInterval) / beatInterval;

  return (
    <div
      style={{
        position: 'absolute',
        top: 40,
        right: 40,
        width: 60,
        height: 60,
        borderRadius: '50%',
        border: '3px solid rgba(0, 212, 255, 0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 50
      }}
    >
      <div
        style={{
          width: '60%',
          height: '60%',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #00d4ff, #ff0080)',
          opacity: 0.3 + Math.sin(beatPhase * Math.PI * 2) * 0.4,
          transform: `scale(${0.5 + beatPhase * 0.5})`
        }}
      />
    </div>
  );
};

// Need to import Remotion hooks
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

/**
 * Generate subtitle file (SRT) for a script
 */
export async function generateSubtitleFile(
  timestamps: ScriptTimestamps,
  outputPath: string,
  format: 'srt' | 'ass' = 'srt'
): Promise<void> {
  if (format === 'srt') {
    const srtContent = generateSrtFromTimestamps(timestamps);
    await fs.writeFile(outputPath, srtContent);
  } else {
    // Generate ASS with kinetic styling
    const kineticSubs = generateKineticSubtitles(timestamps.words);
    await createKineticAssSubtitles(kineticSubs, outputPath, VIDEO_CONFIG.width, VIDEO_CONFIG.height);
  }
}

function generateSrtFromTimestamps(timestamps: ScriptTimestamps): string {
  let srt = '';
  let index = 1;

  for (const sentence of timestamps.sentences) {
    const startTime = formatSrtTime(sentence.start);
    const endTime = formatSrtTime(sentence.end);

    srt += `${index}\n`;
    srt += `${startTime} --> ${endTime}\n`;
    srt += `${sentence.text}\n\n`;
    index++;
  }

  return srt;
}

function formatSrtTime(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
}

async function createKineticAssSubtitles(
  words: KineticSubtitle[],
  outputPath: string,
  videoWidth: number,
  videoHeight: number
): Promise<void> {
  const header = `[Script Info]
Title: Kinetic Subtitles
ScriptType: v4.00+
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709
PlayResX: ${videoWidth}
PlayResY: ${videoHeight}

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Montserrat ExtraBold,72,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,3,3,1,2,50,50,100,1
Style: Emphasis,Montserrat ExtraBold,84,&H00FFFF00,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,3,4,1,2,50,50,100,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  let events = '';
  for (const w of words) {
    const style = w.emphasis ? 'Emphasis' : 'Default';
    const alignment = w.position === 'top' ? 8 : w.position === 'center' ? 5 : 2;
    const start = formatAssTime(w.start);
    const end = formatAssTime(w.end);

    const effect = w.emphasis ? '{\\t(0,200,\\fscx120\\fscy120)\\t(200,400,\\fscx100\\fscy100)}' : '';

    events += `Dialogue: 0,${start},${end},${style},,0,0,0,${effect},${w.word}\n`;
  }

  await fs.writeFile(outputPath, header + events);
}

function formatAssTime(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const centiseconds = Math.floor((ms % 1000) / 10);
  return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
}

/**
 * Create CTA end screen video
 */
async function createCtaScreen(
  outputPath: string,
  language: 'en' | 'ru',
  duration: number = 5
): Promise<void> {
  const ctaText = language === 'en'
    ? '0% Fees • Free PRO for first 200 users • Link in bio'
    : '0% Комиссий • Бесплатный PRO для первых 200 • Ссылка в профиле';

  await createCtaEndScreen(outputPath, ctaText, duration, VIDEO_CONFIG.width, VIDEO_CONFIG.height);
}

/**
 * Compose a single video using Remotion + FFmpeg
 */
export async function composeVideo(
  language: 'en' | 'ru',
  hookNumber: number,
  options: {
    clipsDir?: string;
    audioDir?: string;
    outputDir?: string;
    useRemotion?: boolean;
  } = {}
): Promise<string> {
  const {
    clipsDir = path.join(__dirname, '../assets/clips'),
    audioDir = path.join(__dirname, `../assets/audio/${language}`),
    outputDir = path.join(__dirname, `../output/${language}`),
    useRemotion = true
  } = options;

  await fs.ensureDir(outputDir);

  const script = HOOK_SCRIPTS[language].find(s => s.id === hookNumber);
  if (!script) {
    throw new Error(`Script ${hookNumber} not found for ${language}`);
  }

  // Load timestamps
  const timestampsPath = path.join(audioDir, `script-${hookNumber}.json`);
  const timestamps: ScriptTimestamps = await fs.readJson(timestampsPath);

  // Get audio file
  const audioPath = path.join(audioDir, `script-${hookNumber}.mp3`);
  if (!await fs.pathExists(audioPath)) {
    throw new Error(`Audio not found: ${audioPath}`);
  }

  // Get clips
  const clipFiles = SCENE_COMPONENTS.map(s => path.join(clipsDir, `${s.id}.webm`));
  const missingClips = clipFiles.filter(f => !fs.existsSync(f));
  if (missingClips.length > 0) {
    console.warn(`⚠️ Missing clips: ${missingClips.join(', ')}`);
  }

  const outputPath = path.join(outputDir, `video-${hookNumber}.mp4`);

  console.log(`\n🎬 Composing video ${hookNumber} (${language.toUpperCase()})`);
  console.log(`   Script: ${script.id}`);
  console.log(`   Audio: ${path.basename(audioPath)}`);
  console.log(`   Clips: ${clipFiles.filter(fs.existsSync).length}/${clipFiles.length}`);
  console.log(`   Output: ${outputPath}`);

  if (useRemotion) {
    // Use Remotion for composition
    await composeWithRemotion({
      language,
      hookNumber,
      script,
      timestamps,
      clips: clipFiles,
      audioPath,
      outputPath
    });
  } else {
    // Use FFmpeg directly
    await composeWithFFmpeg({
      language,
      hookNumber,
      script,
      timestamps,
      clips: clipFiles,
      audioPath,
      outputPath
    });
  }

  console.log(`   ✅ Video created: ${outputPath}`);
  return outputPath;
}

/**
 * Compose using Remotion renderer
 */
async function composeWithRemotion(params: {
  language: 'en' | 'ru';
  hookNumber: number;
  script: AudioScript;
  timestamps: ScriptTimestamps;
  clips: string[];
  audioPath: string;
  outputPath: string;
}): Promise<void> {
  const { language, hookNumber, script, timestamps, clips, audioPath, outputPath } = params;

  // Bundle the Remotion project
  console.log('   📦 Bundling Remotion project...');
  const bundleLocation = await bundle(path.join(__dirname, '../index.ts'), {
    webpackOverride: (config) => ({
      ...config,
      externals: {
        ...config.externals,
        'react': 'React',
        'react-dom': 'ReactDOM'
      }
    })
  });

  // Get compositions
  const compositions = await getCompositions(bundleLocation);
  const composition = selectComposition(compositions, 'MainVideo');

  // Render video
  console.log('   🎥 Rendering with Remotion...');
  await renderMedia({
    composition,
    serveUrl: bundleLocation,
    codec: 'h264',
    outputLocation: outputPath,
    inputProps: {
      language,
      hookNumber,
      script,
      timestamps,
      clips,
      audioPath
    },
    onProgress: (progress) => {
      if (Math.round(progress * 100) % 10 === 0) {
        console.log(`   Progress: ${Math.round(progress * 100)}%`);
      }
    }
  });
}

/**
 * Compose using FFmpeg directly (faster, no Remotion overhead)
 */
async function composeWithFFmpeg(params: {
  language: 'en' | 'ru';
  hookNumber: number;
  script: AudioScript;
  timestamps: ScriptTimestamps;
  clips: string[];
  audioPath: string;
  outputPath: string;
}): Promise<void> {
  const { language, hookNumber, script, timestamps, clips, audioPath, outputPath } = params;

  const existingClips = clips.filter(fs.existsSync);
  if (existingClips.length === 0) {
    throw new Error('No clips available for composition');
  }

  // Create CTA end screen
  const ctaPath = outputPath.replace('.mp4', '-cta.mp4');
  await createCtaScreen(ctaPath, language, 5);

  // Add CTA to clips
  const allClips = [...existingClips, ctaPath];

  // Generate subtitle file
  const subtitlePath = outputPath.replace('.mp4', '.ass');
  await generateSubtitleFile(timestamps, subtitlePath, 'ass');

  // Get audio duration
  const audioDuration = await getAudioDuration(audioPath);

  // Render final video with FFmpeg
  await renderFinalVideo(
    allClips,
    audioPath,
    subtitlePath,
    null, // No background music for now
    outputPath,
    {
      width: VIDEO_CONFIG.width,
      height: VIDEO_CONFIG.height,
      fps: VIDEO_CONFIG.fps,
      crf: 23,
      preset: 'medium',
      audioBitrate: '192k'
    }
  );

  // Cleanup temp files
  await fs.remove(ctaPath);
  await fs.remove(subtitlePath);
}

/**
 * Compose all videos for a language
 */
export async function composeAllVideos(
  language: 'en' | 'ru',
  options: {
    clipsDir?: string;
    audioDir?: string;
    outputDir?: string;
    useRemotion?: boolean;
    concurrency?: number;
  } = {}
): Promise<string[]> {
  const { concurrency = 2 } = options;

  console.log(`\n🚀 Composing all ${language.toUpperCase()} videos (${HOOK_SCRIPTS[language].length} hooks)`);

  const results: string[] = [];
  const scripts = HOOK_SCRIPTS[language];

  // Process in batches
  for (let i = 0; i < scripts.length; i += concurrency) {
    const batch = scripts.slice(i, i + concurrency);
    const batchPromises = batch.map(script =>
      composeVideo(language, script.id, options).catch(error => {
        console.error(`   ❌ Hook ${script.id} failed:`, error.message);
        return null;
      })
    );

    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults.filter(Boolean) as string[]);
  }

  console.log(`\n✅ All ${language.toUpperCase()} videos composed: ${results.length}/${scripts.length}`);
  return results;
}

/**
 * Compose all languages
 */
export async function composeAllLanguages(
  options: {
    clipsDir?: string;
    audioDir?: string;
    outputDir?: string;
    useRemotion?: boolean;
  } = {}
): Promise<{ en: string[]; ru: string[] }> {
  console.log('🚀 Starting multi-language video composition');

  const [enResults, ruResults] = await Promise.all([
    composeAllVideos('en', options),
    composeAllVideos('ru', options)
  ]);

  console.log('\n🎉 All videos composed!');
  console.log(`   English: ${enResults.length} videos`);
  console.log(`   Russian: ${ruResults.length} videos`);

  return { en: enResults, ru: ruResults };
}

/**
 * Main CLI entry point
 */
async function main() {
  const args = process.argv.slice(2);
  const language = (args.find(a => a.startsWith('--lang='))?.split('=')[1] || 'all') as 'en' | 'ru' | 'all';
  const hookNumber = args.find(a => a.startsWith('--hook='))?.split('=')[1];
  const useRemotion = !args.includes('--no-remotion');
  const concurrency = parseInt(args.find(a => a.startsWith('--concurrency='))?.split('=')[1] || '2');

  try {
    if (language === 'all') {
      await composeAllLanguages({ useRemotion, concurrency });
    } else if (language === 'en' || language === 'ru') {
      if (hookNumber) {
        await composeVideo(language, parseInt(hookNumber), { useRemotion });
      } else {
        await composeAllVideos(language, { useRemotion, concurrency });
      }
    } else {
      console.error('Invalid language. Use --lang=en, --lang=ru, or --lang=all');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Video composition failed:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { VideoComposition, VIDEO_CONFIG, SCENE_COMPONENTS };