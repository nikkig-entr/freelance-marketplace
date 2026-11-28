/**
 * Master Orchestration Script
 * Single command: npm run generate:videos
 * Renders 5 hooks × 2 languages = 10 videos
 */

import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { recordAllScenes } from './record-scenes';
import { generateAllLanguages, validateAudioFiles } from './generate-audio';
import { composeAllLanguages } from './compose-video';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface GenerationOptions {
  skipRecording?: boolean;
  skipAudio?: boolean;
  skipComposition?: boolean;
  language?: 'en' | 'ru' | 'all';
  useRemotion?: boolean;
  concurrency?: number;
  headed?: boolean;
}

async function checkPrerequisites(): Promise<void> {
  console.log('🔍 Checking prerequisites...\n');

  // Check Node.js version
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
  if (majorVersion < 18) {
    throw new Error(`Node.js 18+ required, found ${nodeVersion}`);
  }
  console.log(`   ✅ Node.js ${nodeVersion}`);

  // Check ffmpeg
  try {
    require('child_process').execSync('ffmpeg -version', { stdio: 'ignore' });
    console.log('   ✅ FFmpeg available');
  } catch {
    throw new Error('FFmpeg not found. Please install FFmpeg.');
  }

  // Check edge-tts (Python)
  try {
    require('child_process').execSync('edge-tts --version', { stdio: 'ignore' });
    console.log('   ✅ edge-tts available');
  } catch {
    console.warn('   ⚠️ edge-tts not found. Will attempt to install via pip.');
  }

  // Check Playwright browsers
  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    await browser.close();
    console.log('   ✅ Playwright Chromium available');
  } catch (error) {
    console.warn('   ⚠️ Playwright Chromium may need installation: npx playwright install chromium');
  }

  console.log('\n✅ All prerequisites checked\n');
}

async function ensureDirectories(): Promise<void> {
  const dirs = [
    'assets/clips',
    'assets/audio/en',
    'assets/audio/ru',
    'output/en',
    'output/ru',
    'dist'
  ];

  for (const dir of dirs) {
    await fs.ensureDir(path.join(__dirname, '..', dir));
  }
}

async function runRecording(options: GenerationOptions): Promise<void> {
  if (options.skipRecording) {
    console.log('⏭️  Skipping scene recording\n');
    return;
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📹 PHASE 1: Recording UI Scenes');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await recordAllScenes({
    headless: !options.headed
  });

  console.log('\n✅ Scene recording complete\n');
}

async function runAudioGeneration(options: GenerationOptions): Promise<void> {
  if (options.skipAudio) {
    console.log('⏭️  Skipping audio generation\n');
    return;
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎵 PHASE 2: Generating Multi-Language Audio');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const languages = options.language === 'all' ? ['en', 'ru'] : [options.language || 'en'];

  for (const lang of languages) {
    await generateAllAudio(lang as 'en' | 'ru');
    const valid = await validateAudioFiles(lang as 'en' | 'ru');
    if (!valid) {
      throw new Error(`Audio validation failed for ${lang}`);
    }
  }

  console.log('\n✅ Audio generation complete\n');
}

async function runComposition(options: GenerationOptions): Promise<void> {
  if (options.skipComposition) {
    console.log('⏭️  Skipping video composition\n');
    return;
  }

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎬 PHASE 3: Composing Final Videos');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const languages = options.language === 'all' ? ['en', 'ru'] : [options.language || 'en'];

  for (const lang of languages) {
    await composeAllVideos(lang as 'en' | 'ru', {
      useRemotion: options.useRemotion,
      concurrency: options.concurrency
    });
  }

  console.log('\n✅ Video composition complete\n');
}

async function generateSummary(): Promise<void> {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 GENERATION SUMMARY');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const outputDir = path.join(__dirname, '../output');
  const languages = ['en', 'ru'];

  for (const lang of languages) {
    const langDir = path.join(outputDir, lang);
    if (await fs.pathExists(langDir)) {
      const files = await fs.readdir(langDir);
      const videos = files.filter(f => f.endsWith('.mp4'));
      console.log(`   ${lang.toUpperCase()}: ${videos.length} videos`);
      videos.forEach(v => {
        const stats = fs.statSync(path.join(langDir, v));
        const sizeMB = (stats.size / 1024 / 1024).toFixed(1);
        console.log(`      - ${v} (${sizeMB} MB)`);
      });
    }
  }

  const clipsDir = path.join(__dirname, '../assets/clips');
  if (await fs.pathExists(clipsDir)) {
    const clips = (await fs.readdir(clipsDir)).filter(f => f.endsWith('.webm'));
    console.log(`\n   Source Clips: ${clips.length}`);
  }

  const audioDir = path.join(__dirname, '../assets/audio');
  if (await fs.pathExists(audioDir)) {
    for (const lang of languages) {
      const langAudioDir = path.join(audioDir, lang);
      if (await fs.pathExists(langAudioDir)) {
        const audioFiles = (await fs.readdir(langAudioDir)).filter(f => f.endsWith('.mp3'));
        console.log(`   ${lang.toUpperCase()} Audio: ${audioFiles.length} files`);
      }
    }
  }

  console.log('\n🎉 All done! Videos ready in /promo-generator/output/{en,ru}/\n');
}

/**
 * Main orchestration function
 */
export async function generateAllVideos(options: GenerationOptions = {}): Promise<void> {
  const startTime = Date.now();

  console.log(`
╔══════════════════════════════════════════════════════════════╗
║     🎬 AUTOMATED MULTI-LANGUAGE VIDEO FACTORY               ║
║     Freelance Marketplace Promo Generator                   ║
║     5 Hooks × 2 Languages = 10 Videos                       ║
╚══════════════════════════════════════════════════════════════╝
  `);

  try {
    await checkPrerequisites();
    await ensureDirectories();
    await runRecording(options);
    await runAudioGeneration(options);
    await runComposition(options);
    await generateSummary();

    const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
    console.log(`⏱️  Total time: ${elapsed} minutes`);

  } catch (error) {
    console.error('\n❌ Generation failed:', error);
    throw error;
  }
}

/**
 * CLI entry point
 */
async function main() {
  const args = process.argv.slice(2);

  const options: GenerationOptions = {
    skipRecording: args.includes('--skip-recording'),
    skipAudio: args.includes('--skip-audio'),
    skipComposition: args.includes('--skip-compose'),
    language: (args.find(a => a.startsWith('--lang='))?.split('=')[1] || 'all') as 'en' | 'ru' | 'all',
    useRemotion: !args.includes('--no-remotion'),
    concurrency: parseInt(args.find(a => a.startsWith('--concurrency='))?.split('=')[1] || '2'),
    headed: args.includes('--headed')
  };

  // Allow running individual phases
  const onlyPhase = args.find(a => a.startsWith('--only='))?.split('=')[1];
  if (onlyPhase) {
    switch (onlyPhase) {
      case 'record':
        options.skipAudio = true;
        options.skipComposition = true;
        break;
      case 'audio':
        options.skipRecording = true;
        options.skipComposition = true;
        break;
      case 'compose':
        options.skipRecording = true;
        options.skipAudio = true;
        break;
    }
  }

  await generateAllVideos(options);
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(() => process.exit(1));
}

export { GenerationOptions };