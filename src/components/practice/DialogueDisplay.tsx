'use client';

import type { DialogueLine } from '@/types/script';

interface DialogueDisplayProps {
  line: DialogueLine | undefined;
  isUserLine: boolean;
  isWaiting: boolean;
  isSpeaking: boolean;
}

export function DialogueDisplay({
  line,
  isUserLine,
  isWaiting,
  isSpeaking,
}: DialogueDisplayProps) {
  if (!line) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        No more lines. Practice complete!
      </div>
    );
  }

  return (
    <div
      className={`
        rounded-xl p-8 transition-all duration-300
        ${
          isUserLine
            ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700'
            : 'bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700'
        }
      `}
    >
      {/* Character name */}
      <div className="mb-4">
        <span
          className={`
            inline-block px-3 py-1 rounded-full text-sm font-semibold
            ${
              isUserLine
                ? 'bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }
          `}
        >
          {line.characterName}
          {isUserLine && ' (You)'}
        </span>

        {/* Status indicator */}
        {isSpeaking && !isUserLine && (
          <span className="ml-3 text-sm text-gray-500 dark:text-gray-400 animate-pulse">
            Speaking...
          </span>
        )}
        {isWaiting && isUserLine && (
          <span className="ml-3 text-sm text-blue-600 dark:text-blue-400">
            Your turn!
          </span>
        )}
      </div>

      {/* Stage direction */}
      {line.stageDirection && (
        <p className="text-sm italic text-gray-500 dark:text-gray-400 mb-3">
          ({line.stageDirection})
        </p>
      )}

      {/* Dialogue text */}
      <p
        className={`
          text-xl leading-relaxed
          ${
            isUserLine
              ? 'text-blue-900 dark:text-blue-100 font-medium'
              : 'text-gray-800 dark:text-gray-200'
          }
        `}
      >
        &ldquo;{line.text}&rdquo;
      </p>
    </div>
  );
}
