export interface VoiceOption {
  voice: SpeechSynthesisVoice;
  label: string;
  language: string;
  isDefault: boolean;
}

export interface SpeechSettings {
  rate: number;
  pitch: number;
  volume: number;
  selectedVoiceURI?: string;
  characterVoices: Record<string, string>;
}
