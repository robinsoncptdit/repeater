'use client';

import type { ParsedScript } from '@/types/script';

interface ScriptPreviewProps {
  script: ParsedScript;
}

export function ScriptPreview({ script }: ScriptPreviewProps) {
  const confidenceLabel =
    script.metadata.parseConfidence > 0.7
      ? 'High'
      : script.metadata.parseConfidence > 0.4
        ? 'Medium'
        : 'Low';

  const confidenceColor =
    script.metadata.parseConfidence > 0.7
      ? 'text-green-600 dark:text-green-400'
      : script.metadata.parseConfidence > 0.4
        ? 'text-yellow-600 dark:text-yellow-400'
        : 'text-red-600 dark:text-red-400';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-500 dark:text-gray-400">File:</span>
          <p className="font-medium text-gray-900 dark:text-white truncate">
            {script.fileName}
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Pages:</span>
          <p className="font-medium text-gray-900 dark:text-white">
            {script.metadata.totalPages}
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Characters:</span>
          <p className="font-medium text-gray-900 dark:text-white">
            {script.characters.length}
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Lines:</span>
          <p className="font-medium text-gray-900 dark:text-white">
            {script.lines.length}
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Format:</span>
          <p className="font-medium text-gray-900 dark:text-white capitalize">
            {script.metadata.detectedFormat}
          </p>
        </div>
        <div>
          <span className="text-gray-500 dark:text-gray-400">Confidence:</span>
          <p className={`font-medium ${confidenceColor}`}>{confidenceLabel}</p>
        </div>
      </div>

      {script.metadata.parseConfidence < 0.5 && (
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-800 dark:text-yellow-200">
            The script format may not have been fully recognized. Some lines might
            be missing or incorrectly attributed.
          </p>
        </div>
      )}
    </div>
  );
}
