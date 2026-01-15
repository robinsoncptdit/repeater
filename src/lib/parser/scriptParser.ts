import { v4 as uuidv4 } from 'uuid';
import type { ParsedScript, DialogueLine, Character, SceneMarker, ScriptFormat } from '@/types/script';
import {
  COLON_FORMAT,
  CENTERED_NAME,
  PARENTHETICAL_FORMAT,
  ACT_MARKER,
  SCENE_MARKER,
  STAGE_DIRECTION_LINE,
  CONTINUATION,
  isExcludedName,
  normalizeCharacterName,
} from './formatPatterns';

interface ParsedLine {
  characterName: string;
  dialogue: string;
  stageDirection?: string;
  lineIndex: number;
}

function detectFormat(lines: string[]): ScriptFormat {
  let colonMatches = 0;
  let centeredMatches = 0;
  const sampleSize = Math.min(lines.length, 100);

  for (let i = 0; i < sampleSize; i++) {
    const line = lines[i].trim();
    if (COLON_FORMAT.test(line)) colonMatches++;
    if (CENTERED_NAME.test(line) && i + 1 < lines.length && lines[i + 1].trim().length > 0) {
      centeredMatches++;
    }
  }

  if (colonMatches > centeredMatches * 1.5) return 'standard';
  if (centeredMatches > colonMatches * 1.5) return 'centered';
  if (colonMatches > 0 || centeredMatches > 0) return 'standard';
  return 'unknown';
}

function parseColonFormat(lines: string[]): ParsedLine[] {
  const parsed: ParsedLine[] = [];
  let currentCharacter: string | null = null;
  let currentDialogue: string[] = [];
  let currentStageDirection: string | undefined;
  let startIndex = 0;

  const flushCurrent = () => {
    if (currentCharacter && currentDialogue.length > 0) {
      parsed.push({
        characterName: currentCharacter,
        dialogue: currentDialogue.join(' ').trim(),
        stageDirection: currentStageDirection,
        lineIndex: startIndex,
      });
    }
    currentDialogue = [];
    currentStageDirection = undefined;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Check for stage direction line
    const stageMatch = STAGE_DIRECTION_LINE.exec(line);
    if (stageMatch) {
      continue;
    }

    // Check for act/scene markers
    if (ACT_MARKER.test(line) || SCENE_MARKER.test(line)) {
      flushCurrent();
      currentCharacter = null;
      continue;
    }

    // Check for parenthetical format: CHARACTER (direction): dialogue
    const parenMatch = PARENTHETICAL_FORMAT.exec(line);
    if (parenMatch) {
      flushCurrent();
      const [, name, direction, dialogue] = parenMatch;
      const normalizedName = normalizeCharacterName(name);
      if (!isExcludedName(normalizedName)) {
        currentCharacter = normalizedName;
        currentStageDirection = direction;
        startIndex = i;
        if (dialogue.trim()) {
          currentDialogue.push(dialogue.trim());
        }
      }
      continue;
    }

    // Check for colon format: CHARACTER: dialogue
    const colonMatch = COLON_FORMAT.exec(line);
    if (colonMatch) {
      flushCurrent();
      const [, name, dialogue] = colonMatch;
      const normalizedName = normalizeCharacterName(name);
      if (!isExcludedName(normalizedName)) {
        currentCharacter = normalizedName;
        startIndex = i;
        if (dialogue.trim()) {
          currentDialogue.push(dialogue.trim());
        }
      }
      continue;
    }

    // Continuation of current dialogue
    if (currentCharacter && line.length > 0) {
      currentDialogue.push(line);
    }
  }

  flushCurrent();
  return parsed;
}

function parseCenteredFormat(lines: string[]): ParsedLine[] {
  const parsed: ParsedLine[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    // Skip empty lines
    if (!line) {
      i++;
      continue;
    }

    // Check for act/scene markers
    if (ACT_MARKER.test(line) || SCENE_MARKER.test(line)) {
      i++;
      continue;
    }

    // Check if this looks like a character name (all caps on its own line)
    if (CENTERED_NAME.test(line)) {
      const normalizedName = normalizeCharacterName(line);
      if (!isExcludedName(normalizedName)) {
        const startIndex = i;
        i++;

        // Collect dialogue until next character name or empty lines
        const dialogueLines: string[] = [];
        while (i < lines.length) {
          const nextLine = lines[i].trim();

          // Stop at empty lines (usually indicates new speaker)
          if (!nextLine) {
            // Skip single empty line, stop at double
            if (i + 1 < lines.length && !lines[i + 1].trim()) {
              break;
            }
            i++;
            continue;
          }

          // Stop at next character name
          if (CENTERED_NAME.test(nextLine) && !isExcludedName(normalizeCharacterName(nextLine))) {
            break;
          }

          // Stop at act/scene markers
          if (ACT_MARKER.test(nextLine) || SCENE_MARKER.test(nextLine)) {
            break;
          }

          dialogueLines.push(nextLine);
          i++;
        }

        if (dialogueLines.length > 0) {
          parsed.push({
            characterName: normalizedName,
            dialogue: dialogueLines.join(' ').trim(),
            lineIndex: startIndex,
          });
        }
        continue;
      }
    }

    i++;
  }

  return parsed;
}

function extractScenes(lines: string[]): SceneMarker[] {
  const scenes: SceneMarker[] = [];
  let currentAct: string | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    const actMatch = ACT_MARKER.exec(line);
    if (actMatch) {
      currentAct = actMatch[1];
      scenes.push({
        id: uuidv4(),
        type: 'act',
        label: `Act ${currentAct}`,
        startLineIndex: i,
      });
      continue;
    }

    const sceneMatch = SCENE_MARKER.exec(line);
    if (sceneMatch) {
      const sceneNum = sceneMatch[1];
      const label = currentAct ? `Act ${currentAct}, Scene ${sceneNum}` : `Scene ${sceneNum}`;
      scenes.push({
        id: uuidv4(),
        type: 'scene',
        label,
        startLineIndex: i,
      });
    }
  }

  // Set end indices
  for (let i = 0; i < scenes.length - 1; i++) {
    scenes[i].endLineIndex = scenes[i + 1].startLineIndex - 1;
  }

  return scenes;
}

function buildCharacters(parsedLines: ParsedLine[]): Character[] {
  const characterMap = new Map<string, { count: number; firstAppearance: number }>();

  for (const line of parsedLines) {
    const existing = characterMap.get(line.characterName);
    if (existing) {
      existing.count++;
    } else {
      characterMap.set(line.characterName, {
        count: 1,
        firstAppearance: line.lineIndex,
      });
    }
  }

  return Array.from(characterMap.entries())
    .map(([name, data]) => ({
      id: uuidv4(),
      name: name.charAt(0) + name.slice(1).toLowerCase(),
      normalizedName: name,
      lineCount: data.count,
      firstAppearance: data.firstAppearance,
    }))
    .sort((a, b) => b.lineCount - a.lineCount);
}

function assignScenesToLines(
  lines: DialogueLine[],
  scenes: SceneMarker[]
): void {
  if (scenes.length === 0) return;

  for (const line of lines) {
    for (let i = scenes.length - 1; i >= 0; i--) {
      const scene = scenes[i];
      if (line.lineNumber >= scene.startLineIndex) {
        line.sceneId = scene.id;
        break;
      }
    }
  }
}

function calculateConfidence(
  parsedLines: ParsedLine[],
  characters: Character[],
  totalLines: number
): number {
  if (totalLines === 0) return 0;

  // Factors for confidence:
  // 1. Ratio of parsed lines to total lines
  const parsedRatio = Math.min(parsedLines.length / (totalLines * 0.3), 1);

  // 2. Number of distinct characters (2-20 is reasonable)
  const charScore = characters.length >= 2 && characters.length <= 30 ? 1 : 0.5;

  // 3. Average lines per character (should be > 1)
  const avgLines = parsedLines.length / Math.max(characters.length, 1);
  const avgScore = avgLines > 1 ? 1 : 0.5;

  return Math.min((parsedRatio * 0.5 + charScore * 0.25 + avgScore * 0.25), 1);
}

export async function parseScript(
  rawText: string,
  fileName: string
): Promise<ParsedScript> {
  const lines = rawText.split('\n');
  const format = detectFormat(lines);

  let parsedLines: ParsedLine[];
  if (format === 'centered') {
    parsedLines = parseCenteredFormat(lines);
  } else {
    parsedLines = parseColonFormat(lines);
  }

  // If colon format didn't find much, try centered
  if (parsedLines.length < 5 && format !== 'centered') {
    const centeredParsed = parseCenteredFormat(lines);
    if (centeredParsed.length > parsedLines.length) {
      parsedLines = centeredParsed;
    }
  }

  const characters = buildCharacters(parsedLines);
  const scenes = extractScenes(lines);

  const dialogueLines: DialogueLine[] = parsedLines.map((pl, index) => ({
    id: uuidv4(),
    characterName: pl.characterName,
    text: pl.dialogue,
    pageNumber: 1, // Could be enhanced with page tracking
    lineNumber: pl.lineIndex, // Use the original line index from raw text for scene matching
    stageDirection: pl.stageDirection,
  }));

  assignScenesToLines(dialogueLines, scenes);

  const confidence = calculateConfidence(parsedLines, characters, lines.length);

  return {
    id: uuidv4(),
    fileName,
    uploadedAt: new Date(),
    rawText,
    characters,
    lines: dialogueLines,
    scenes,
    metadata: {
      totalPages: 1,
      parseConfidence: confidence,
      detectedFormat: format,
    },
  };
}
