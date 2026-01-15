// Regex patterns for different script formats

// Standard colon format: "CHARACTER:" or "CHARACTER :"
export const COLON_FORMAT = /^([A-Z][A-Z\s.\-']{1,30}):\s*(.*)$/;

// Character name on own line (all caps, 2+ chars)
export const CENTERED_NAME = /^([A-Z][A-Z\s.\-']{2,30})$/;

// Name with parenthetical: "CHARACTER (aside):" or "CHARACTER (angrily)"
export const PARENTHETICAL_FORMAT = /^([A-Z][A-Z\s.\-']+)\s*\(([^)]+)\)\s*:?\s*(.*)$/;

// Continuation markers: "CHARACTER (CONT'D):" or "CHARACTER (CONT'D)"
export const CONTINUATION = /\(CONT'?D\)/i;

// Stage directions in brackets or parentheses on their own line
export const STAGE_DIRECTION_LINE = /^\s*[\[(]([^\])\]]+)[\])]\s*$/;

// Inline stage directions
export const INLINE_STAGE_DIRECTION = /\(([^)]{1,50})\)/g;

// Act markers
export const ACT_MARKER = /^(?:ACT|Act)\s+([IVXLCDM\d]+)/i;

// Scene markers
export const SCENE_MARKER = /^(?:SCENE|Scene)\s+([IVXLCDM\d]+)/i;

// Names to exclude (stage directions, transitions)
export const EXCLUDED_NAMES = new Set([
  'FADE IN',
  'FADE OUT',
  'CUT TO',
  'DISSOLVE TO',
  'CONTINUED',
  'MORE',
  'END',
  'CURTAIN',
  'LIGHTS',
  'BLACKOUT',
  'INTERMISSION',
  'THE END',
  'SCENE',
  'ACT',
  'ENTER',
  'EXIT',
  'EXEUNT',
]);

export function isExcludedName(name: string): boolean {
  const normalized = name.trim().toUpperCase();
  return EXCLUDED_NAMES.has(normalized) || normalized.length < 2;
}

export function normalizeCharacterName(name: string): string {
  return name
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .replace(/\(CONT'?D\)/i, '')
    .trim();
}
