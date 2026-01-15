'use client';

import { ProgressBar } from '@/components/ui';
import type { ParseStatus } from '@/hooks';

interface ParseProgressProps {
  status: ParseStatus;
  progress: number;
  error?: string | null;
  onRetry?: () => void;
}

const statusMessages: Record<ParseStatus, string> = {
  idle: 'Ready to upload',
  loading: 'Loading PDF...',
  extracting: 'Extracting text...',
  parsing: 'Analyzing script...',
  complete: 'Parsing complete!',
  error: 'Error occurred',
};

export function ParseProgress({
  status,
  progress,
  error,
  onRetry,
}: ParseProgressProps) {
  if (status === 'idle') return null;

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <div className="text-center">
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
          {statusMessages[status]}
        </p>
        {status === 'error' && error && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-2">{error}</p>
        )}
      </div>

      {status !== 'error' && status !== 'complete' && (
        <ProgressBar value={progress} showLabel />
      )}

      {status === 'complete' && (
        <div className="flex justify-center">
          <div className="w-12 h-12 text-green-500">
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
        </div>
      )}

      {status === 'error' && onRetry && (
        <div className="flex justify-center">
          <button
            onClick={onRetry}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
