export interface DialogueLine {
  id: string;
  characterName: string;
  text: string;
  pageNumber: number;
  lineNumber: number;
  sceneId?: string;
  stageDirection?: string;
}

export interface Character {
  id: string;
  name: string;
  normalizedName: string;
  lineCount: number;
  firstAppearance: number;
}

export interface SceneMarker {
  id: string;
  type: 'act' | 'scene';
  label: string;
  startLineIndex: number;
  endLineIndex?: number;
}

export type ScriptFormat =
  | 'standard'      // CHARACTER NAME: dialogue
  | 'centered'      // CHARACTER NAME (centered, dialogue below)
  | 'all-caps'      // ALL CAPS names, mixed case dialogue
  | 'unknown';

export interface ParsedScript {
  id: string;
  fileName: string;
  uploadedAt: Date;
  rawText: string;
  characters: Character[];
  lines: DialogueLine[];
  scenes: SceneMarker[];
  metadata: {
    title?: string;
    totalPages: number;
    parseConfidence: number;
    detectedFormat: ScriptFormat;
  };
}
