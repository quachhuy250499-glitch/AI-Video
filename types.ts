export enum VideoTopic {
  PHILOSOPHY = 'Philosophy of Life',
  BUDDHISM = 'Buddhism',
  BUSINESS = 'Business Lessons'
}

export enum VideoLanguage {
  VIETNAMESE = 'Vietnamese',
  ENGLISH = 'English'
}

export enum VideoVoice {
  FEMALE = 'Female',
  MALE = 'Male'
}

export enum VideoFormat {
  LANDSCAPE_16_9 = '16:9',
  PORTRAIT_9_16 = '9:16'
}

export enum VideoDuration {
  SHORT = 'Short (~1 min)',
  MEDIUM = 'Medium (~3 min)',
  LONG = 'Long (~5 min)'
}

export interface VideoConfig {
  topic: VideoTopic;
  language: VideoLanguage;
  voice: VideoVoice;
  format: VideoFormat;
  duration: VideoDuration;
  customTopic?: string;
}

export interface ScriptSegment {
  id: string;
  narration: string;
  visualPrompt: string;
  estimatedDuration: number; // in seconds
  imageUrl?: string; // Generated image URL
  audioUrl?: string; // Generated audio URL for this specific segment (optional, if doing per-segment)
}

export interface ProjectState {
  config: VideoConfig;
  script: ScriptSegment[];
  isGeneratingScript: boolean;
  isGeneratingAssets: boolean;
  fullAudioUrl?: string; // Combined audio
  currentStep: number; // 0: Config, 1: Script, 2: Assets, 3: Preview
}

export type SceneImage = {
  segmentId: string;
  url: string;
}