/**
 * Timestamp utilities for video editing synchronization
 * Handles word-level timestamps from edge-tts and scene timing
 */

export interface WordTimestamp {
  word: string;
  start: number;  // milliseconds
  end: number;    // milliseconds
}

export interface ScriptTimestamps {
  language: string;
  scriptId: number;
  totalDuration: number;
  words: WordTimestamp[];
  sentences: SentenceTimestamp[];
}

export interface SentenceTimestamp {
  text: string;
  start: number;
  end: number;
  words: WordTimestamp[];
}

export interface SceneTiming {
  sceneId: string;
  startTime: number;
  endTime: number;
  duration: number;
  scriptSegments: number[]; // indices of script sentences
}

/**
 * Parse edge-tts word boundary output into structured timestamps
 */
export function parseEdgeTtsBoundaries(output: string): WordTimestamp[] {
  const words: WordTimestamp[] = [];
  const lines = output.trim().split('\n');

  for (const line of lines) {
    const match = line.match(/^(\d+)-(\d+)\s+(.+)$/);
    if (match) {
      words.push({
        word: match[3].trim(),
        start: parseInt(match[1], 10),
        end: parseInt(match[2], 10)
      });
    }
  }

  return words;
}

/**
 * Group words into sentences based on punctuation
 */
export function groupIntoSentences(words: WordTimestamp[]): SentenceTimestamp[] {
  const sentences: SentenceTimestamp[] = [];
  let currentSentence: WordTimestamp[] = [];
  let sentenceText = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    currentSentence.push(word);
    sentenceText += word.word + ' ';

    // Check if this word ends a sentence
    const isEndOfSentence = /[.!?]$/.test(word.word.trim());
    const isLastWord = i === words.length - 1;

    if (isEndOfSentence || isLastWord) {
      sentences.push({
        text: sentenceText.trim(),
        start: currentSentence[0].start,
        end: currentSentence[currentSentence.length - 1].end,
        words: [...currentSentence]
      });
      currentSentence = [];
      sentenceText = '';
    }
  }

  return sentences;
}

/**
 * Calculate scene timings based on script duration and scene count
 */
export function calculateSceneTimings(
  scriptDuration: number,
  sceneCount: number,
  overlapMs: number = 500
): SceneTiming[] {
  const baseDuration = scriptDuration / sceneCount;
  const timings: SceneTiming[] = [];

  for (let i = 0; i < sceneCount; i++) {
    const startTime = i * baseDuration;
    const endTime = (i + 1) * baseDuration + overlapMs;

    timings.push({
      sceneId: `scene-${i}`,
      startTime,
      endTime,
      duration: endTime - startTime,
      scriptSegments: [i]
    });
  }

  return timings;
}

/**
 * Format milliseconds to HH:MM:SS.mmm
 */
export function formatTime(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
}

/**
 * Format milliseconds to SRT timestamp format (HH:MM:SS,mmm)
 */
export function formatSrtTime(ms: number): string {
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
}

/**
 * Generate SRT subtitle content from word timestamps
 */
export function generateSrt(words: WordTimestamp[], wordsPerLine: number = 3): string {
  let srt = '';
  let index = 1;

  for (let i = 0; i < words.length; i += wordsPerLine) {
    const chunk = words.slice(i, i + wordsPerLine);
    const startTime = chunk[0].start;
    const endTime = chunk[chunk.length - 1].end;
    const text = chunk.map(w => w.word).join(' ');

    srt += `${index}\n`;
    srt += `${formatSrtTime(startTime)} --> ${formatSrtTime(endTime)}\n`;
    srt += `${text}\n\n`;
    index++;
  }

  return srt;
}

/**
 * Generate kinetic subtitle data for Hormozi-style animation
 */
export interface KineticSubtitle {
  word: string;
  start: number;
  end: number;
  emphasis: boolean;
  position: 'top' | 'center' | 'bottom';
}

export function generateKineticSubtitles(
  words: WordTimestamp[],
  emphasisWords: string[] = []
): KineticSubtitle[] {
  return words.map((word, index) => {
    const isEmphasis = emphasisWords.some(ew =>
      word.word.toLowerCase().includes(ew.toLowerCase())
    );

    // Alternate positions for visual variety
    const positions: ('top' | 'center' | 'bottom')[] = ['center', 'bottom', 'top'];
    const position = positions[index % 3];

    return {
      word: word.word,
      start: word.start,
      end: word.end,
      emphasis: isEmphasis,
      position
    };
  });
}

/**
 * Sync video clips to audio timestamps
 */
export function syncClipsToAudio(
  clipDurations: number[],
  audioDuration: number
): { clipIndex: number; startTime: number; endTime: number; speed: number }[] {
  const totalClipDuration = clipDurations.reduce((a, b) => a + b, 0);
  const speedFactor = totalClipDuration / audioDuration;

  const syncData = [];
  let currentTime = 0;

  for (let i = 0; i < clipDurations.length; i++) {
    const clipDuration = clipDurations[i];
    const adjustedDuration = clipDuration / speedFactor;

    syncData.push({
      clipIndex: i,
      startTime: currentTime,
      endTime: currentTime + adjustedDuration,
      speed: speedFactor
    });

    currentTime += adjustedDuration;
  }

  return syncData;
}