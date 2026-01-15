'use client';

import { Button } from '@/components/ui';

interface PlaybackControlsProps {
  isPlaying: boolean;
  isWaiting: boolean;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onRepeat: () => void;
  onConfirmLine: () => void;
  disabled?: boolean;
}

export function PlaybackControls({
  isPlaying,
  isWaiting,
  onPlay,
  onPause,
  onNext,
  onPrevious,
  onRepeat,
  onConfirmLine,
  disabled = false,
}: PlaybackControlsProps) {
  return (
    <div className="space-y-4">
      {/* Main action button */}
      {isWaiting ? (
        <Button
          size="lg"
          className="w-full"
          onClick={onConfirmLine}
          disabled={disabled}
        >
          I&apos;ve Said My Line - Continue
        </Button>
      ) : (
        <Button
          size="lg"
          className="w-full"
          onClick={isPlaying ? onPause : onPlay}
          disabled={disabled}
        >
          {isPlaying ? 'Pause' : 'Play'}
        </Button>
      )}

      {/* Secondary controls */}
      <div className="flex gap-2">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={onPrevious}
          disabled={disabled}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5 mr-1"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5L8.25 12l7.5-7.5"
            />
          </svg>
          Previous
        </Button>

        <Button
          variant="secondary"
          className="flex-1"
          onClick={onRepeat}
          disabled={disabled}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5 mr-1"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
            />
          </svg>
          Repeat
        </Button>

        <Button
          variant="secondary"
          className="flex-1"
          onClick={onNext}
          disabled={disabled}
        >
          Skip
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5 ml-1"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.25 4.5l7.5 7.5-7.5 7.5"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
}
