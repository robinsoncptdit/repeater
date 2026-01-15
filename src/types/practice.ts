import { DialogueLine, Character } from './script';

export type PracticeStatus = 'idle' | 'playing' | 'paused' | 'waiting' | 'complete';

export interface PracticeSession {
  scriptId: string;
  userCharacter: Character;
  currentLineIndex: number;
  status: PracticeStatus;
  selectedScenes: string[];
  practiceLines: DialogueLine[];
  startTime?: Date;
  completedLines: number;
  skippedLines: number;
  repeatedLines: number;
}

export interface PlaybackState {
  isPlaying: boolean;
  waitingForUser: boolean;
  autoAdvance: boolean;
  delayBetweenLines: number;
}
