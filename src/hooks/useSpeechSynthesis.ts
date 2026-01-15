'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SpeechController, getAvailableVoices, findVoiceByURI } from '@/lib/speech';
import { useSettingsStore } from '@/stores';

export function useSpeechSynthesis() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const controllerRef = useRef<SpeechController | null>(null);
  const { speech } = useSettingsStore();

  useEffect(() => {
    controllerRef.current = new SpeechController();
    getAvailableVoices().then(setVoices);

    return () => {
      controllerRef.current?.stop();
    };
  }, []);

  const speak = useCallback(
    (text: string, voiceURI?: string, onEnd?: () => void) => {
      if (!controllerRef.current) return;

      const voice = findVoiceByURI(
        voices,
        voiceURI ?? speech.selectedVoiceURI ?? ''
      );

      setIsSpeaking(true);
      setIsPaused(false);

      controllerRef.current.speak(text, {
        voice,
        rate: speech.rate,
        pitch: speech.pitch,
        volume: speech.volume,
        onEnd: () => {
          setIsSpeaking(false);
          onEnd?.();
        },
        onError: () => {
          setIsSpeaking(false);
        },
      });
    },
    [voices, speech]
  );

  const pause = useCallback(() => {
    controllerRef.current?.pause();
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    controllerRef.current?.resume();
    setIsPaused(false);
  }, []);

  const stop = useCallback(() => {
    controllerRef.current?.stop();
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  return {
    voices,
    isSpeaking,
    isPaused,
    speak,
    pause,
    resume,
    stop,
  };
}
