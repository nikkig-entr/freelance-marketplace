/**
 * Remotion Entry Point
 * Registers the main video composition for rendering
 */

import { Composition, registerRoot } from '@remotion/renderer';
import React from 'react';
import { VideoComposition } from './compose-video';
import { VIDEO_CONFIG, HOOK_SCRIPTS, AudioScript, ScriptTimestamps } from './scenes/types';

interface RootProps {
  language: 'en' | 'ru';
  hookNumber: number;
  script: AudioScript;
  timestamps: ScriptTimestamps;
  clips: string[];
  audioPath: string;
}

const Root: React.FC<RootProps> = ({
  language,
  hookNumber,
  script,
  timestamps,
  clips,
  audioPath
}) => {
  return (
    <VideoComposition
      language={language}
      hookNumber={hookNumber}
      script={script}
      timestamps={timestamps}
      clips={clips}
      audioPath={audioPath}
    />
  );
};

// Register compositions for each hook and language
HOOK_SCRIPTS.en.forEach((script) => {
  registerRoot({
    component: Root,
    durationInFrames: VIDEO_CONFIG.totalFrames,
    fps: VIDEO_CONFIG.fps,
    width: VIDEO_CONFIG.width,
    height: VIDEO_CONFIG.height,
    defaultProps: {
      language: 'en',
      hookNumber: script.id,
      script,
      timestamps: {
        language: 'en',
        scriptId: script.id,
        totalDuration: script.duration * 1000,
        words: [],
        sentences: []
      },
      clips: [],
      audioPath: ''
    } as RootProps,
    id: `en-hook-${script.id}`
  });
});

HOOK_SCRIPTS.ru.forEach((script) => {
  registerRoot({
    component: Root,
    durationInFrames: VIDEO_CONFIG.totalFrames,
    fps: VIDEO_CONFIG.fps,
    width: VIDEO_CONFIG.width,
    height: VIDEO_CONFIG.height,
    defaultProps: {
      language: 'ru',
      hookNumber: script.id,
      script,
      timestamps: {
        language: 'ru',
        scriptId: script.id,
        totalDuration: script.duration * 1000,
        words: [],
        sentences: []
      },
      clips: [],
      audioPath: ''
    } as RootProps,
    id: `ru-hook-${script.id}`
  });
});

// Also register a generic composition for dynamic rendering
registerRoot({
  component: Root,
  durationInFrames: VIDEO_CONFIG.totalFrames,
  fps: VIDEO_CONFIG.fps,
  width: VIDEO_CONFIG.width,
  height: VIDEO_CONFIG.height,
  defaultProps: {
    language: 'en',
    hookNumber: 1,
    script: HOOK_SCRIPTS.en[0],
    timestamps: {
      language: 'en',
      scriptId: 1,
      totalDuration: 18000,
      words: [],
      sentences: []
    },
    clips: [],
    audioPath: ''
  } as RootProps,
  id: 'MainVideo'
});

export { Root, VIDEO_CONFIG };