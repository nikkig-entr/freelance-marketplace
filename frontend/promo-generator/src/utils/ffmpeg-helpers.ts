/**
 * FFmpeg helper utilities for video processing
 * Handles clip concatenation, audio mixing, subtitle burning, and encoding
 */

import { execSync } from 'child_process';
import * as fs from 'fs-extra';
import * as path from 'path';
import ffmpegStatic from 'ffmpeg-static';

const FFMPEG_PATH = ffmpegStatic || 'ffmpeg';

export interface VideoClip {
  path: string;
  duration: number;
  width: number;
  height: number;
}

export interface AudioTrack {
  path: string;
  duration: number;
  language: string;
}

export interface SubtitleTrack {
  path: string;
  language: string;
  format: 'srt' | 'ass';
}

export interface RenderOptions {
  outputPath: string;
  width: number;
  height: number;
  fps: number;
  crf: number;
  preset: string;
  audioBitrate: string;
}

/**
 * Get video duration using ffprobe
 */
export async function getVideoDuration(videoPath: string): Promise<number> {
  const cmd = `${FFMPEG_PATH} -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`;
  const output = execSync(cmd, { encoding: 'utf-8' }).trim();
  return parseFloat(output);
}

/**
 * Get video dimensions
 */
export async function getVideoDimensions(videoPath: string): Promise<{ width: number; height: number }> {
  const cmd = `${FFMPEG_PATH} -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "${videoPath}"`;
  const output = execSync(cmd, { encoding: 'utf-8' }).trim();
  const [width, height] = output.split('x').map(Number);
  return { width, height };
}

/**
 * Get audio duration
 */
export async function getAudioDuration(audioPath: string): Promise<number> {
  const cmd = `${FFMPEG_PATH} -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioPath}"`;
  const output = execSync(cmd, { encoding: 'utf-8' }).trim();
  return parseFloat(output);
}

/**
 * Create a silent audio track of specified duration
 */
export async function createSilentAudio(duration: number, outputPath: string): Promise<void> {
  const cmd = `${FFMPEG_PATH} -y -f lavfi -i anullsrc=r=44100:cl=stereo -t ${duration} -c:a aac -b:a 128k "${outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });
}

/**
 * Concatenate multiple video clips with smooth transitions
 */
export async function concatenateClips(
  clips: string[],
  outputPath: string,
  transitionDuration: number = 0.5
): Promise<void> {
  // Create concat file
  const concatFile = outputPath.replace(/\.[^.]+$/, '_concat.txt');
  const concatContent = clips.map(c => `file '${path.resolve(c)}'`).join('\n');
  await fs.writeFile(concatFile, concatContent);

  try {
    // Use filter_complex for smooth transitions
    if (clips.length > 1 && transitionDuration > 0) {
      const filterParts: string[] = [];
      let currentInput = '[0:v]';

      for (let i = 1; i < clips.length; i++) {
        const nextInput = `[${i}:v]`;
        const outputLabel = `[v${i}]`;
        filterParts.push(`${currentInput}${nextInput}xfade=transition=fade:duration=${transitionDuration}:offset=${i * 5}${outputLabel}`);
        currentInput = outputLabel;
      }

      const filterComplex = filterParts.join(';');
      const lastOutput = `[v${clips.length - 1}]`;

      const cmd = `${FFMPEG_PATH} -y ${clips.map(c => `-i "${c}"`).join(' ')} -filter_complex "${filterComplex}" -map "${lastOutput}" -c:v libx264 -preset medium -crf 23 "${outputPath}"`;
      execSync(cmd, { stdio: 'inherit' });
    } else {
      // Simple concat
      const cmd = `${FFMPEG_PATH} -y -f concat -safe 0 -i "${concatFile}" -c copy "${outputPath}"`;
      execSync(cmd, { stdio: 'inherit' });
    }
  } finally {
    await fs.remove(concatFile);
  }
}

/**
 * Mix audio tracks (voiceover + background music)
 */
export async function mixAudio(
  voiceoverPath: string,
  musicPath: string | null,
  outputPath: string,
  musicVolume: number = 0.15,
  voiceVolume: number = 1.0
): Promise<void> {
  if (!musicPath || !(await fs.pathExists(musicPath))) {
    // Just copy voiceover with volume adjustment
    const cmd = `${FFMPEG_PATH} -y -i "${voiceoverPath}" -af "volume=${voiceVolume}" -c:a aac -b:a 192k "${outputPath}"`;
    execSync(cmd, { stdio: 'inherit' });
    return;
  }

  const cmd = `${FFMPEG_PATH} -y -i "${voiceoverPath}" -i "${musicPath}" -filter_complex "[0:a]volume=${voiceVolume}[v];[1:a]volume=${musicVolume},aloop=loop=-1:size=2e+09[m];[v][m]amix=inputs=2:duration=first:dropout_transition=3[a]" -map "[a]" -c:a aac -b:a 192k "${outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });
}

/**
 * Burn subtitles into video (hardcoded)
 */
export async function burnSubtitles(
  videoPath: string,
  subtitlePath: string,
  outputPath: string,
  fontSize: number = 48,
  fontColor: string = 'white',
  outlineColor: string = 'black',
  outlineWidth: number = 2,
  position: 'bottom' | 'center' | 'top' = 'bottom'
): Promise<void> {
  const positionMap = {
    bottom: 'main_h-text_h-50',
    center: '(main_h-text_h)/2',
    top: '50'
  };

  const style = `Fontsize=${fontSize},PrimaryColour=&H${hexColor(fontColor)},OutlineColour=&H${hexColor(outlineColor)},BorderStyle=3,Outline=${outlineWidth},Shadow=1,Alignment=${position === 'top' ? 8 : position === 'center' ? 5 : 2},MarginV=50`;

  const cmd = `${FFMPEG_PATH} -y -i "${videoPath}" -vf "subtitles='${subtitlePath.replace(/'/g, "\\'")}':force_style='${style}'" -c:v libx264 -preset medium -crf 23 -c:a copy "${outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });
}

/**
 * Convert color to ASS format (BBGGRR)
 */
function hexColor(color: string): string {
  const hex = color.replace('#', '');
  if (hex.length === 3) {
    return hex.split('').map(c => c + c).reverse().join('');
  }
  // Convert RRGGBB to BBGGRR
  return hex.match(/.{2}/g)!.reverse().join('');
}

/**
 * Create kinetic typography subtitles (ASS format for advanced styling)
 */
export async function createKineticAssSubtitles(
  words: Array<{ word: string; start: number; end: number; emphasis: boolean; position: 'top' | 'center' | 'bottom' }>,
  outputPath: string,
  videoWidth: number = 1080,
  videoHeight: number = 1920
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
Style: Default,Montserrat ExtraBold,72,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,3,3,1,2,50,50,50,1
Style: Emphasis,Montserrat ExtraBold,84,&H00FFFF00,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,3,4,1,2,50,50,50,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  let events = '';
  for (const w of words) {
    const style = w.emphasis ? 'Emphasis' : 'Default';
    const alignment = w.position === 'top' ? 8 : w.position === 'center' ? 5 : 2;
    const start = formatAssTime(w.start);
    const end = formatAssTime(w.end);

    // Add kinetic effect - scale up on emphasis
    const effect = w.emphasis ? '{\\t(0,200,\\fscx120\\fscy120)\\t(200,400,\\fscx100\\fscy100)}' : '';

    events += `Dialogue: 0,${start},${end},${style},,0,0,0,${effect},${w.word}\n`;
  }

  await fs.writeFile(outputPath, header + events);
}

/**
 * Format time for ASS subtitles (H:MM:SS.cc)
 */
function formatAssTime(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const centiseconds = Math.floor((ms % 1000) / 10);

  return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
}

/**
 * Render final video with all components
 */
export async function renderFinalVideo(
  clips: string[],
  voiceoverPath: string,
  subtitlePath: string,
  musicPath: string | null,
  outputPath: string,
  options: Partial<RenderOptions> = {}
): Promise<void> {
  const opts: RenderOptions = {
    outputPath,
    width: 1080,
    height: 1920,
    fps: 30,
    crf: 23,
    preset: 'medium',
    audioBitrate: '192k',
    ...options
  };

  // Step 1: Concatenate clips
  const tempVideo = outputPath.replace(/\.[^.]+$/, '_temp.mp4');
  await concatenateClips(clips, tempVideo);

  // Step 2: Mix audio
  const tempAudio = outputPath.replace(/\.[^.]+$/, '_audio.m4a');
  await mixAudio(voiceoverPath, musicPath, tempAudio);

  // Step 3: Combine video + audio + subtitles
  const subtitleExt = path.extname(subtitlePath).toLowerCase();
  let filterComplex = '';

  if (subtitleExt === '.ass') {
    filterComplex = `-vf "ass='${subtitlePath.replace(/'/g, "\\'")}'"`;
  } else {
    filterComplex = `-vf "subtitles='${subtitlePath.replace(/'/g, "\\'")}':force_style='Fontsize=72,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=3,Outline=3,Shadow=1,Alignment=2,MarginV=100'"`;
  }

  const cmd = `${FFMPEG_PATH} -y -i "${tempVideo}" -i "${tempAudio}" ${filterComplex} -c:v libx264 -preset ${opts.preset} -crf ${opts.crf} -r ${opts.fps} -c:a aac -b:a ${opts.audioBitrate} -shortest "${opts.outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });

  // Cleanup temp files
  await fs.remove(tempVideo);
  await fs.remove(tempAudio);
}

/**
 * Create CTA end screen
 */
export async function createCtaEndScreen(
  outputPath: string,
  text: string = "0% Fees • Free PRO for first 200 users • Link in bio",
  duration: number = 5,
  width: number = 1080,
  height: number = 1920
): Promise<void> {
  // Create a gradient background with text using lavfi
  const cmd = `${FFMPEG_PATH} -y -f lavfi -i "color=c=0x0a0a0f:size=${width}x${height}:duration=${duration}:rate=30" -vf "drawtext=text='${text.replace(/'/g, "\\'")}':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize=60:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2,drawtext=text='@freelancemarketplace':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:fontsize=36:fontcolor=#888888:x=(w-text_w)/2:y=(h-text_h)/2+100" -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p "${outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });
}

/**
 * Generate beat-sync markers for video editing
 */
export async function generateBeatMarkers(audioPath: string, outputPath: string, bpm: number = 120): Promise<void> {
  const beatInterval = 60000 / bpm; // ms per beat

  // Use ffmpeg to detect beats (simplified - in production use librosa/aubio)
  const cmd = `${FFMPEG_PATH} -y -i "${audioPath}" -af "asetnsamples=n=44100,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level" -f null - 2>&1 | grep "RMS_level" > "${outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });
}

/**
 * Speed up/slow down video to match audio duration
 */
export async function adjustVideoSpeed(
  inputPath: string,
  outputPath: string,
  speedFactor: number
): Promise<void> {
  const videoFilter = speedFactor > 1
    ? `setpts=${1/speedFactor}*PTS`
    : `setpts=${1/speedFactor}*PTS`;

  const audioFilter = speedFactor > 1
    ? `atempo=${speedFactor}`
    : `atempo=${speedFactor}`;

  const cmd = `${FFMPEG_PATH} -y -i "${inputPath}" -filter:v "${videoFilter}" -filter:a "${audioFilter}" -c:v libx264 -preset medium -crf 23 "${outputPath}"`;
  execSync(cmd, { stdio: 'inherit' });
}