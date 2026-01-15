export class SpeechController {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.synth = window.speechSynthesis;
    }
  }

  speak(
    text: string,
    options: {
      voice?: SpeechSynthesisVoice;
      rate?: number;
      pitch?: number;
      volume?: number;
      onEnd?: () => void;
      onError?: (error: SpeechSynthesisErrorEvent) => void;
    } = {}
  ): void {
    if (!this.synth) return;

    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);

    if (options.voice) utterance.voice = options.voice;
    utterance.rate = options.rate ?? 1;
    utterance.pitch = options.pitch ?? 1;
    utterance.volume = options.volume ?? 1;

    utterance.onend = () => {
      this.currentUtterance = null;
      options.onEnd?.();
    };

    utterance.onerror = (event) => {
      this.currentUtterance = null;
      options.onError?.(event);
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  pause(): void {
    this.synth?.pause();
  }

  resume(): void {
    this.synth?.resume();
  }

  stop(): void {
    this.synth?.cancel();
    this.currentUtterance = null;
  }

  get isPaused(): boolean {
    return this.synth?.paused ?? false;
  }

  get isSpeaking(): boolean {
    return this.synth?.speaking ?? false;
  }
}

export async function getAvailableVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined') return [];

  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    let voices = synth.getVoices();

    if (voices.length > 0) {
      resolve(voices);
      return;
    }

    // Chrome requires waiting for voiceschanged event
    const handleVoicesChanged = () => {
      voices = synth.getVoices();
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      resolve(voices);
    };

    synth.addEventListener('voiceschanged', handleVoicesChanged);

    // Fallback timeout
    setTimeout(() => {
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      resolve(synth.getVoices());
    }, 1000);
  });
}

export function getEnglishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return voices.filter((v) => v.lang.startsWith('en'));
}

export function findVoiceByURI(
  voices: SpeechSynthesisVoice[],
  uri: string
): SpeechSynthesisVoice | undefined {
  return voices.find((v) => v.voiceURI === uri);
}
