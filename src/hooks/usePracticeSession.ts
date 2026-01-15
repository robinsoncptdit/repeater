'use client';

import { useCallback, useEffect, useRef } from 'react';
import { usePracticeStore, useScriptStore, useSettingsStore } from '@/stores';
import { useSpeechSynthesis } from './useSpeechSynthesis';

export function usePracticeSession() {
  const { session, playback, nextLine, setWaitingForUser, markLineComplete } =
    usePracticeStore();
  const { currentScript } = useScriptStore();
  const { speech } = useSettingsStore();
  const { speak, stop, isSpeaking } = useSpeechSynthesis();
  const hasSpokenRef = useRef<number | null>(null);

  const currentLine = session?.practiceLines[session.currentLineIndex];
  const isUserLine =
    currentLine?.characterName === session?.userCharacter.normalizedName;

  // Speak the current line when it changes and it's not user's line
  useEffect(() => {
    if (!session || !playback.isPlaying || !currentLine) return;
    if (session.status === 'complete') return;

    // Prevent speaking the same line twice
    if (hasSpokenRef.current === session.currentLineIndex) return;

    if (isUserLine) {
      // It's the user's turn
      setWaitingForUser(true);
    } else {
      // Speak the other character's line
      hasSpokenRef.current = session.currentLineIndex;

      // Get character-specific voice if set
      const characterVoice =
        speech.characterVoices[currentLine.characterName] ||
        speech.selectedVoiceURI;

      // Add delay before speaking
      const timer = setTimeout(() => {
        speak(currentLine.text, characterVoice, () => {
          // After speaking, move to next line
          markLineComplete();
          nextLine();
        });
      }, playback.delayBetweenLines);

      return () => clearTimeout(timer);
    }
  }, [
    session?.currentLineIndex,
    playback.isPlaying,
    currentLine,
    isUserLine,
    session?.status,
  ]);

  // Reset hasSpokenRef when session changes
  useEffect(() => {
    if (!session) {
      hasSpokenRef.current = null;
    }
  }, [session?.scriptId]);

  // User confirms they've said their line
  const confirmUserLine = useCallback(() => {
    if (!playback.waitingForUser) return;
    hasSpokenRef.current = null; // Allow next line to be spoken
    markLineComplete();
    setWaitingForUser(false);
    nextLine();
  }, [playback.waitingForUser, markLineComplete, setWaitingForUser, nextLine]);

  // Get the next few lines for preview
  const upcomingLines = session
    ? session.practiceLines.slice(
        session.currentLineIndex + 1,
        session.currentLineIndex + 4
      )
    : [];

  const progress = session
    ? (session.currentLineIndex / session.practiceLines.length) * 100
    : 0;

  return {
    currentLine,
    isUserLine,
    isWaiting: playback.waitingForUser,
    isSpeaking,
    confirmUserLine,
    stop,
    upcomingLines,
    progress,
    isComplete: session?.status === 'complete',
  };
}
