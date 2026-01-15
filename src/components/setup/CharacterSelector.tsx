'use client';

import type { Character } from '@/types/script';

interface CharacterSelectorProps {
  characters: Character[];
  selectedCharacter: Character | null;
  onSelect: (character: Character) => void;
}

export function CharacterSelector({
  characters,
  selectedCharacter,
  onSelect,
}: CharacterSelectorProps) {
  if (characters.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No characters detected in the script.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Select the character you want to practice:
      </p>
      <div className="grid gap-3">
        {characters.map((character) => (
          <button
            key={character.id}
            onClick={() => onSelect(character)}
            className={`
              w-full p-4 rounded-lg border-2 text-left transition-all
              ${
                selectedCharacter?.id === character.id
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }
            `}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`
                    w-5 h-5 rounded-full border-2 flex items-center justify-center
                    ${
                      selectedCharacter?.id === character.id
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }
                  `}
                >
                  {selectedCharacter?.id === character.id && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
                <span className="font-medium text-gray-900 dark:text-white">
                  {character.name}
                </span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {character.lineCount} lines
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
