import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SpeechSettings } from '@/types/speech';

interface SettingsState {
  speech: SpeechSettings;

  setRate: (rate: number) => void;
  setPitch: (pitch: number) => void;
  setVolume: (volume: number) => void;
  setVoice: (voiceURI: string) => void;
  setCharacterVoice: (characterId: string, voiceURI: string) => void;
  resetSettings: () => void;
}

const defaultSpeechSettings: SpeechSettings = {
  rate: 1,
  pitch: 1,
  volume: 1,
  selectedVoiceURI: undefined,
  characterVoices: {},
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      speech: defaultSpeechSettings,

      setRate: (rate) =>
        set((state) => ({
          speech: { ...state.speech, rate: Math.max(0.5, Math.min(2, rate)) },
        })),

      setPitch: (pitch) =>
        set((state) => ({
          speech: { ...state.speech, pitch: Math.max(0, Math.min(2, pitch)) },
        })),

      setVolume: (volume) =>
        set((state) => ({
          speech: { ...state.speech, volume: Math.max(0, Math.min(1, volume)) },
        })),

      setVoice: (voiceURI) =>
        set((state) => ({
          speech: { ...state.speech, selectedVoiceURI: voiceURI },
        })),

      setCharacterVoice: (characterId, voiceURI) =>
        set((state) => ({
          speech: {
            ...state.speech,
            characterVoices: {
              ...state.speech.characterVoices,
              [characterId]: voiceURI,
            },
          },
        })),

      resetSettings: () => set({ speech: defaultSpeechSettings }),
    }),
    {
      name: 'settings-storage',
    }
  )
);
