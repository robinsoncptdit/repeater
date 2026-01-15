'use client';

import type { SceneMarker } from '@/types/script';

interface SceneSelectorProps {
  scenes: SceneMarker[];
  selectedScenes: string[];
  onToggle: (sceneId: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
}

export function SceneSelector({
  scenes,
  selectedScenes,
  onToggle,
  onSelectAll,
  onDeselectAll,
}: SceneSelectorProps) {
  if (scenes.length === 0) {
    return null;
  }

  const allSelected = selectedScenes.length === scenes.length;
  const noneSelected = selectedScenes.length === 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Optionally select specific scenes to practice:
        </p>
        <div className="flex gap-2 text-sm">
          <button
            onClick={onSelectAll}
            disabled={allSelected}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 disabled:opacity-50"
          >
            Select All
          </button>
          <span className="text-gray-400">|</span>
          <button
            onClick={onDeselectAll}
            disabled={noneSelected}
            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid gap-2 max-h-48 overflow-y-auto">
        {scenes.map((scene) => (
          <label
            key={scene.id}
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedScenes.includes(scene.id)}
              onChange={() => onToggle(scene.id)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-gray-900 dark:text-white">{scene.label}</span>
          </label>
        ))}
      </div>

      {noneSelected && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          No scenes selected - all scenes will be included
        </p>
      )}
    </div>
  );
}
