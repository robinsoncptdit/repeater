'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button, ProgressBar } from '@/components/ui';
import {
  DialogueDisplay,
  PlaybackControls,
  VoiceSettings,
  UpcomingLines,
} from '@/components/practice';
import { usePracticeSession } from '@/hooks';
import { usePracticeStore, useScriptStore } from '@/stores';

export default function PracticePage() {
  const router = useRouter();
  const { currentScript } = useScriptStore();
  const {
    session,
    playback,
    play,
    pause,
    nextLine,
    previousLine,
    repeatLine,
    skipLine,
    endSession,
  } = usePracticeStore();

  const {
    currentLine,
    isUserLine,
    isWaiting,
    isSpeaking,
    confirmUserLine,
    stop,
    upcomingLines,
    progress,
    isComplete,
  } = usePracticeSession();

  const [showSettings, setShowSettings] = useState(false);

  // Redirect if no session
  useEffect(() => {
    if (!session && typeof window !== 'undefined') {
      router.push('/setup');
    }
  }, [session, router]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          if (isWaiting) {
            confirmUserLine();
          } else if (playback.isPlaying) {
            pause();
          } else {
            play();
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          skipLine();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          previousLine();
          break;
        case 'KeyR':
          e.preventDefault();
          repeatLine();
          break;
        case 'Escape':
          e.preventDefault();
          pause();
          stop();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isWaiting,
    playback.isPlaying,
    play,
    pause,
    confirmUserLine,
    skipLine,
    previousLine,
    repeatLine,
    stop,
  ]);

  const handleEndSession = useCallback(() => {
    stop();
    endSession();
    router.push('/setup');
  }, [stop, endSession, router]);

  if (!session || !currentScript) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Practice Mode
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Playing as{' '}
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {session.userCharacter.name}
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSettings(!showSettings)}
            >
              Settings
            </Button>
            <Button variant="ghost" size="sm" onClick={handleEndSession}>
              End
            </Button>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
            <span>
              Line {session.currentLineIndex + 1} of{' '}
              {session.practiceLines.length}
            </span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <ProgressBar value={progress} />
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <Card className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Voice Settings
            </h2>
            <VoiceSettings />
          </Card>
        )}

        {/* Main Content */}
        {isComplete ? (
          <Card className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 text-green-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Practice Complete!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You completed {session.completedLines} lines.
              {session.skippedLines > 0 && ` Skipped ${session.skippedLines}.`}
              {session.repeatedLines > 0 &&
                ` Repeated ${session.repeatedLines}.`}
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => router.push('/setup')}>
                Practice Again
              </Button>
              <Button variant="secondary" onClick={() => router.push('/')}>
                New Script
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Current Line */}
            <DialogueDisplay
              line={currentLine}
              isUserLine={isUserLine}
              isWaiting={isWaiting}
              isSpeaking={isSpeaking}
            />

            {/* Controls */}
            <PlaybackControls
              isPlaying={playback.isPlaying}
              isWaiting={isWaiting}
              onPlay={play}
              onPause={() => {
                pause();
                stop();
              }}
              onNext={skipLine}
              onPrevious={previousLine}
              onRepeat={repeatLine}
              onConfirmLine={confirmUserLine}
            />

            {/* Upcoming Lines */}
            <Card variant="bordered">
              <UpcomingLines
                lines={upcomingLines}
                userCharacterName={session.userCharacter.normalizedName}
              />
            </Card>
          </div>
        )}

        {/* Keyboard shortcuts hint */}
        <div className="mt-8 text-center text-xs text-gray-400 dark:text-gray-500">
          <p>
            Keyboard: <kbd className="px-1 bg-gray-200 dark:bg-gray-700 rounded">Space</kbd> Play/Pause/Continue
            {' '}<kbd className="px-1 bg-gray-200 dark:bg-gray-700 rounded">←</kbd> Previous
            {' '}<kbd className="px-1 bg-gray-200 dark:bg-gray-700 rounded">→</kbd> Skip
            {' '}<kbd className="px-1 bg-gray-200 dark:bg-gray-700 rounded">R</kbd> Repeat
          </p>
        </div>
      </div>
    </main>
  );
}
