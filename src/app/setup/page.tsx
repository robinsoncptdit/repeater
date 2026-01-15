'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button } from '@/components/ui';
import { CharacterSelector, SceneSelector, ScriptPreview } from '@/components/setup';
import { useScriptStore, usePracticeStore } from '@/stores';
import type { Character } from '@/types/script';

export default function SetupPage() {
  const router = useRouter();
  const { currentScript, clearScript } = useScriptStore();
  const { startSession } = usePracticeStore();

  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectedScenes, setSelectedScenes] = useState<string[]>([]);

  // Redirect to home if no script is loaded (must be in useEffect to avoid hook order issues)
  useEffect(() => {
    if (!currentScript) {
      router.push('/');
    }
  }, [currentScript, router]);

  const handleSceneToggle = useCallback((sceneId: string) => {
    setSelectedScenes((prev) =>
      prev.includes(sceneId)
        ? prev.filter((id) => id !== sceneId)
        : [...prev, sceneId]
    );
  }, []);

  const handleSelectAllScenes = useCallback(() => {
    if (currentScript) {
      setSelectedScenes(currentScript.scenes.map((s) => s.id));
    }
  }, [currentScript]);

  const handleDeselectAllScenes = useCallback(() => {
    setSelectedScenes([]);
  }, []);

  const handleStartPractice = useCallback(() => {
    if (!selectedCharacter || !currentScript) return;

    startSession(
      currentScript.id,
      selectedCharacter,
      currentScript.lines,
      selectedScenes
    );

    router.push('/practice');
  }, [selectedCharacter, currentScript, selectedScenes, startSession, router]);

  const handleNewScript = useCallback(() => {
    clearScript();
    router.push('/');
  }, [clearScript, router]);

  // Show nothing while redirecting
  if (!currentScript) {
    return null;
  }

  // Calculate how many lines the user will practice
  const filteredLines =
    selectedScenes.length > 0
      ? currentScript.lines.filter(
          (l) => l.sceneId && selectedScenes.includes(l.sceneId)
        )
      : currentScript.lines;

  const userLines = selectedCharacter
    ? filteredLines.filter(
        (l) => l.characterName === selectedCharacter.normalizedName
      ).length
    : 0;

  const otherLines = filteredLines.length - userLines;

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Setup Practice Session
          </h1>
          <Button variant="ghost" size="sm" onClick={handleNewScript}>
            New Script
          </Button>
        </div>

        <div className="space-y-6">
          {/* Script Info */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Script Info
            </h2>
            <ScriptPreview script={currentScript} />
          </Card>

          {/* Character Selection */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Your Character
            </h2>
            <CharacterSelector
              characters={currentScript.characters}
              selectedCharacter={selectedCharacter}
              onSelect={setSelectedCharacter}
            />
          </Card>

          {/* Scene Selection */}
          {currentScript.scenes.length > 0 && (
            <Card>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Scenes
              </h2>
              <SceneSelector
                scenes={currentScript.scenes}
                selectedScenes={selectedScenes}
                onToggle={handleSceneToggle}
                onSelectAll={handleSelectAllScenes}
                onDeselectAll={handleDeselectAllScenes}
              />
            </Card>
          )}

          {/* Practice Summary */}
          {selectedCharacter && (
            <Card variant="bordered">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Practice Summary
              </h2>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                    {userLines}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Your lines
                  </p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-gray-600 dark:text-gray-400">
                    {otherLines}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Other lines (spoken by app)
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Start Button */}
          <Button
            size="lg"
            className="w-full"
            disabled={!selectedCharacter}
            onClick={handleStartPractice}
          >
            Start Practice
          </Button>
        </div>
      </div>
    </main>
  );
}
