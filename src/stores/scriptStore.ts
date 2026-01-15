import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ParsedScript } from '@/types/script';

interface ScriptState {
  currentScript: ParsedScript | null;
  isLoading: boolean;
  parseError: string | null;

  setScript: (script: ParsedScript) => void;
  clearScript: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useScriptStore = create<ScriptState>()(
  persist(
    (set) => ({
      currentScript: null,
      isLoading: false,
      parseError: null,

      setScript: (script) => set({ currentScript: script, parseError: null }),
      clearScript: () => set({ currentScript: null, parseError: null }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ parseError: error, isLoading: false }),
    }),
    {
      name: 'script-storage',
      partialize: (state) => ({ currentScript: state.currentScript }),
    }
  )
);
