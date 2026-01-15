'use client';

import type { DialogueLine } from '@/types/script';

interface UpcomingLinesProps {
  lines: DialogueLine[];
  userCharacterName: string;
}

export function UpcomingLines({ lines, userCharacterName }: UpcomingLinesProps) {
  if (lines.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
        Coming up:
      </p>
      <div className="space-y-2">
        {lines.map((line, index) => {
          const isUserLine = line.characterName === userCharacterName;
          return (
            <div
              key={line.id}
              className={`
                p-3 rounded-lg text-sm
                ${
                  isUserLine
                    ? 'bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800'
                    : 'bg-gray-50 dark:bg-gray-800/30'
                }
                ${index > 0 ? 'opacity-60' : ''}
              `}
            >
              <span
                className={`
                  font-semibold
                  ${
                    isUserLine
                      ? 'text-blue-700 dark:text-blue-300'
                      : 'text-gray-700 dark:text-gray-300'
                  }
                `}
              >
                {line.characterName}
                {isUserLine && ' (You)'}:
              </span>
              <span className="text-gray-600 dark:text-gray-400 ml-2">
                {line.text.length > 80
                  ? line.text.substring(0, 80) + '...'
                  : line.text}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
