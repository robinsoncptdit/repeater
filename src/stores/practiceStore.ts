import { create } from 'zustand';
import type { PracticeSession, PlaybackState, PracticeStatus } from '@/types/practice';
import type { Character, DialogueLine } from '@/types/script';

interface PracticeState {
  session: PracticeSession | null;
  playback: PlaybackState;

  // Session actions
  startSession: (
    scriptId: string,
    userCharacter: Character,
    lines: DialogueLine[],
    selectedScenes?: string[]
  ) => void;
  endSession: () => void;

  // Playback actions
  play: () => void;
  pause: () => void;
  nextLine: () => void;
  previousLine: () => void;
  repeatLine: () => void;
  goToLine: (index: number) => void;
  setWaitingForUser: (waiting: boolean) => void;
  setStatus: (status: PracticeStatus) => void;

  // Settings
  setDelayBetweenLines: (delay: number) => void;
  setAutoAdvance: (auto: boolean) => void;

  // Progress
  markLineComplete: () => void;
  skipLine: () => void;
}

export const usePracticeStore = create<PracticeState>((set, get) => ({
  session: null,
  playback: {
    isPlaying: false,
    waitingForUser: false,
    autoAdvance: true,
    delayBetweenLines: 500,
  },

  startSession: (scriptId, userCharacter, lines, selectedScenes = []) => {
    // Filter lines by selected scenes if any
    const practiceLines =
      selectedScenes.length > 0
        ? lines.filter((l) => l.sceneId && selectedScenes.includes(l.sceneId))
        : lines;

    set({
      session: {
        scriptId,
        userCharacter,
        currentLineIndex: 0,
        status: 'idle',
        selectedScenes,
        practiceLines,
        startTime: new Date(),
        completedLines: 0,
        skippedLines: 0,
        repeatedLines: 0,
      },
      playback: {
        ...get().playback,
        isPlaying: false,
        waitingForUser: false,
      },
    });
  },

  endSession: () => {
    set({
      session: null,
      playback: {
        isPlaying: false,
        waitingForUser: false,
        autoAdvance: true,
        delayBetweenLines: 500,
      },
    });
  },

  play: () => {
    const { session } = get();
    if (!session) return;

    set({
      session: { ...session, status: 'playing' },
      playback: { ...get().playback, isPlaying: true },
    });
  },

  pause: () => {
    const { session, playback } = get();
    if (!session) return;

    set({
      session: { ...session, status: 'paused' },
      playback: { ...playback, isPlaying: false },
    });
  },

  nextLine: () => {
    const { session } = get();
    if (!session) return;

    const nextIndex = session.currentLineIndex + 1;
    if (nextIndex >= session.practiceLines.length) {
      set({
        session: { ...session, status: 'complete', currentLineIndex: nextIndex },
        playback: { ...get().playback, isPlaying: false },
      });
    } else {
      set({
        session: { ...session, currentLineIndex: nextIndex },
        playback: { ...get().playback, waitingForUser: false },
      });
    }
  },

  previousLine: () => {
    const { session } = get();
    if (!session) return;

    const prevIndex = Math.max(0, session.currentLineIndex - 1);
    set({
      session: { ...session, currentLineIndex: prevIndex },
      playback: { ...get().playback, waitingForUser: false },
    });
  },

  repeatLine: () => {
    const { session } = get();
    if (!session) return;

    set({
      session: { ...session, repeatedLines: session.repeatedLines + 1 },
      playback: { ...get().playback, waitingForUser: false },
    });
  },

  goToLine: (index: number) => {
    const { session } = get();
    if (!session) return;

    const clampedIndex = Math.max(0, Math.min(index, session.practiceLines.length - 1));
    set({
      session: { ...session, currentLineIndex: clampedIndex },
      playback: { ...get().playback, waitingForUser: false },
    });
  },

  setWaitingForUser: (waiting: boolean) => {
    const { session, playback } = get();
    if (!session) return;

    set({
      session: { ...session, status: waiting ? 'waiting' : 'playing' },
      playback: { ...playback, waitingForUser: waiting },
    });
  },

  setStatus: (status: PracticeStatus) => {
    const { session } = get();
    if (!session) return;

    set({ session: { ...session, status } });
  },

  setDelayBetweenLines: (delay: number) => {
    set({ playback: { ...get().playback, delayBetweenLines: delay } });
  },

  setAutoAdvance: (auto: boolean) => {
    set({ playback: { ...get().playback, autoAdvance: auto } });
  },

  markLineComplete: () => {
    const { session } = get();
    if (!session) return;

    set({
      session: { ...session, completedLines: session.completedLines + 1 },
    });
  },

  skipLine: () => {
    const { session } = get();
    if (!session) return;

    set({
      session: { ...session, skippedLines: session.skippedLines + 1 },
    });
    get().nextLine();
  },
}));
