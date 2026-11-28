/**
 * Edge-TTS Audio Generator with Word-Level Timestamps
 * Generates voiceovers for EN (en-US-AndrewNeural) + RU (ru-RU-DmitryNeural)
 * Output: /promo-generator/assets/audio/{en,ru}/script-{1-5}.mp3 + .json
 */

import { spawn, execSync } from 'child_process';
import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { HOOK_SCRIPTS, AudioScript } from './scenes/types';
import { parseEdgeTtsBoundaries, WordTimestamp, ScriptTimestamps, groupIntoSentences } from './utils/timestamps';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface EdgeTtsOptions {
  voice: string;
  text: string;
  outputFile: string;
  rate?: string;
  volume?: string;
  pitch?: string;
  writeMedia?: string; // for word boundaries
}

interface AudioGenerationConfig {
  language: 'en' | 'ru';
  voice: string;
  scripts: AudioScript[];
  outputDir: string;
  sampleRate: number;
}

const CONFIGS: Record<'en' | 'ru', AudioGenerationConfig> = {
  en: {
    language: 'en',
    voice: 'en-US-AndrewNeural',
    scripts: HOOK_SCRIPTS.en,
    outputDir: path.join(__dirname, '../assets/audio/en'),
    sampleRate: 22050
  },
  ru: {
    language: 'ru',
    voice: 'ru-RU-DmitryNeural',
    scripts: HOOK_SCRIPTS.ru,
    outputDir: path.join(__dirname, '../assets/audio/ru'),
    sampleRate: 22050
  }
};

/**
 * Check if edge-tts is available
 */
async function checkEdgeTts(): Promise<boolean> {
  try {
    execSync('edge-tts --version', { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Install edge-tts if not available
 */
async function ensureEdgeTts(): Promise<void> {
  const available = await checkEdgeTts();
  if (!available) {
    console.log('📦 Installing edge-tts...');
    try {
      execSync('pip install edge-tts', { stdio: 'inherit' });
      console.log('✅ edge-tts installed');
    } catch (error) {
      console.error('❌ Failed to install edge-tts. Please install manually: pip install edge-tts');
      throw error;
    }
  }
}

/**
 * Generate audio with edge-tts and capture word boundaries
 */
async function generateAudioWithTimestamps(
  options: EdgeTtsOptions
): Promise<{ audioPath: string; boundaries: WordTimestamp[] }> {
  const { voice, text, outputFile, rate = '+0%', volume = '+0%', pitch = '+0Hz', writeMedia } = options;

  // Ensure output directory exists
  await fs.ensureDir(path.dirname(outputFile));

  // Build edge-tts command
  const args = [
    '--voice', voice,
    '--text', text,
    '--write-media', outputFile,
    '--rate', rate,
    '--volume', volume,
    '--pitch', pitch
  ];

  // Add word boundary output if requested
  const boundaryFile = writeMedia || outputFile.replace(/\.mp3$/, '.json');
  args.push('--write-subtitles', boundaryFile);

  return new Promise((resolve, reject) => {
    console.log(`   🎤 Generating: ${path.basename(outputFile)}`);
    console.log(`   Voice: ${voice}`);
    console.log(`   Text length: ${text.length} chars`);

    const child = spawn('edge-tts', args, {
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let stderr = '';
    child.stderr?.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('close', async (code) => {
      if (code !== 0) {
        reject(new Error(`edge-tts failed with code ${code}: ${stderr}`));
        return;
      }

      // Parse word boundaries from the subtitle file
      let boundaries: WordTimestamp[] = [];
      try {
        if (await fs.pathExists(boundaryFile)) {
          const boundaryContent = await fs.readFile(boundaryFile, 'utf-8');
          boundaries = parseEdgeTtsBoundaries(boundaryContent);
          console.log(`   ✅ Generated ${boundaries.length} word timestamps`);
        }
      } catch (error) {
        console.warn(`   ⚠️ Failed to parse boundaries: ${error}`);
      }

      resolve({ audioPath: outputFile, boundaries });
    });

    child.on('error', (error) => {
      reject(new Error(`Failed to spawn edge-tts: ${error.message}`));
    });
  });
}

/**
 * Generate all audio scripts for a language
 */
export async function generateAllAudio(language: 'en' | 'ru' = 'en'): Promise<ScriptTimestamps[]> {
  const config = CONFIGS[language];

  await ensureEdgeTts();
  await fs.ensureDir(config.outputDir);

  console.log(`\n🎵 Generating ${language.toUpperCase()} audio (${config.scripts.length} scripts)`);
  console.log(`   Voice: ${config.voice}`);
  console.log(`   Output: ${config.outputDir}`);

  const results: ScriptTimestamps[] = [];

  for (const script of config.scripts) {
    const outputFile = path.join(config.outputDir, `script-${script.id}.mp3`);
    const boundaryFile = path.join(config.outputDir, `script-${script.id}.json`);

    try {
      const { boundaries } = await generateAudioWithTimestamps({
        voice: config.voice,
        text: script.text,
        outputFile,
        writeMedia: boundaryFile
      });

      // Group into sentences
      const sentences = groupIntoSentences(boundaries);

      // Calculate total duration
      const totalDuration = boundaries.length > 0
        ? boundaries[boundaries.length - 1].end
        : script.duration * 1000;

      const timestamps: ScriptTimestamps = {
        language: config.language,
        scriptId: script.id,
        totalDuration,
        words: boundaries,
        sentences
      };

      // Save timestamps JSON
      await fs.writeJson(boundaryFile, timestamps, { spaces: 2 });

      results.push(timestamps);
      console.log(`   ✅ Script ${script.id}: ${(totalDuration / 1000).toFixed(1)}s, ${boundaries.length} words`);

    } catch (error) {
      console.error(`   ❌ Script ${script.id} failed: ${error}`);
      throw error;
    }
  }

  console.log(`\n✅ All ${language.toUpperCase()} audio generated: ${results.length} files`);
  return results;
}

/**
 * Generate audio for both languages
 */
export async function generateAllLanguages(): Promise<{ en: ScriptTimestamps[]; ru: ScriptTimestamps[] }> {
  console.log('🚀 Starting multi-language audio generation');

  const [enResults, ruResults] = await Promise.all([
    generateAllAudio('en'),
    generateAllAudio('ru')
  ]);

  console.log('\n🎉 All audio generation complete!');
  console.log(`   English: ${enResults.length} scripts`);
  console.log(`   Russian: ${ruResults.length} scripts`);

  return { en: enResults, ru: ruResults };
}

/**
 * Get audio duration using ffprobe
 */
export async function getAudioDuration(audioPath: string): Promise<number> {
  try {
    const cmd = `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioPath}"`;
    const output = execSync(cmd, { encoding: 'utf-8' }).trim();
    return parseFloat(output) * 1000; // Convert to milliseconds
  } catch {
    return 0;
  }
}

/**
 * Validate generated audio files
 */
export async function validateAudioFiles(language: 'en' | 'ru'): Promise<boolean> {
  const config = CONFIGS[language];
  let allValid = true;

  for (const script of config.scripts) {
    const audioFile = path.join(config.outputDir, `script-${script.id}.mp3`);
    const jsonFile = path.join(config.outputDir, `script-${script.id}.json`);

    const audioExists = await fs.pathExists(audioFile);
    const jsonExists = await fs.pathExists(jsonFile);

    if (!audioExists) {
      console.error(`   ❌ Missing audio: ${audioFile}`);
      allValid = false;
    } else {
      const stats = await fs.stat(audioFile);
      if (stats.size < 1000) {
        console.error(`   ❌ Audio too small: ${audioFile} (${stats.size} bytes)`);
        allValid = false;
      }
    }

    if (!jsonExists) {
      console.error(`   ❌ Missing timestamps: ${jsonFile}`);
      allValid = false;
    }
  }

  return allValid;
}

/**
 * Main CLI entry point
 */
async function main() {
  const args = process.argv.slice(2);
  const language = (args.find(a => a.startsWith('--lang='))?.split('=')[1] || 'all') as 'en' | 'ru' | 'all';
  const scriptId = args.find(a => a.startsWith('--script='))?.split('=')[1];

  try {
    if (language === 'all') {
      await generateAllLanguages();
    } else if (language === 'en' || language === 'ru') {
      if (scriptId) {
        // Generate single script
        const config = CONFIGS[language];
        const script = config.scripts.find(s => s.id === parseInt(scriptId));
        if (!script) {
          console.error(`Script ${scriptId} not found for ${language}`);
          process.exit(1);
        }
        await ensureEdgeTts();
        await fs.ensureDir(config.outputDir);
        const outputFile = path.join(config.outputDir, `script-${script.id}.mp3`);
        await generateAudioWithTimestamps({
          voice: config.voice,
          text: script.text,
          outputFile
        });
      } else {
        await generateAllAudio(language);
      }
    } else {
      console.error('Invalid language. Use --lang=en, --lang=ru, or --lang=all');
      process.exit(1);
    }

    // Validate
    if (language === 'all' || language === 'en') {
      const valid = await validateAudioFiles('en');
      console.log(valid ? '✅ English audio validated' : '❌ English audio validation failed');
    }
    if (language === 'all' || language === 'ru') {
      const valid = await validateAudioFiles('ru');
      console.log(valid ? '✅ Russian audio validated' : '❌ Russian audio validation failed');
    }

  } catch (error) {
    console.error('❌ Audio generation failed:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { CONFIGS, EdgeTtsOptions, AudioGenerationConfig };