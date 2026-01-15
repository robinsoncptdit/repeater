# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Line Rehearsal is a web app that helps actors memorize their lines by parsing play script PDFs and using text-to-speech to speak other characters' lines during practice sessions.

## Tech Stack

- **Framework**: Next.js 15 (App Router) with TypeScript
- **State Management**: Zustand with persistence
- **PDF Parsing**: pdfjs-dist (client-side only)
- **Text-to-Speech**: Web Speech API
- **Styling**: Tailwind CSS

## Common Commands

```bash
# Development
npm run dev          # Start dev server on localhost:3000

# Build
npm run build        # Production build
npm run start        # Start production server

# Linting
npm run lint         # Run ESLint
```

## Architecture

### Directory Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── page.tsx         # Upload/landing page
│   ├── setup/           # Character selection
│   └── practice/        # Practice mode
├── components/          # React components
│   ├── ui/              # Reusable UI (Button, Card, ProgressBar)
│   ├── upload/          # DropZone, ParseProgress
│   ├── setup/           # CharacterSelector, SceneSelector
│   └── practice/        # DialogueDisplay, PlaybackControls
├── lib/                 # Core utilities
│   ├── pdf/             # PDF loading (dynamic import for SSR safety)
│   ├── parser/          # Script parsing logic
│   └── speech/          # Web Speech API wrapper
├── stores/              # Zustand stores
│   ├── scriptStore.ts   # Parsed script state
│   ├── practiceStore.ts # Practice session state
│   └── settingsStore.ts # User preferences (voice, speed)
├── hooks/               # Custom React hooks
│   ├── usePdfParser.ts  # PDF parsing workflow
│   ├── useSpeechSynthesis.ts
│   └── usePracticeSession.ts
└── types/               # TypeScript definitions
    ├── script.ts        # ParsedScript, DialogueLine, Character
    ├── practice.ts      # PracticeSession, PlaybackState
    └── speech.ts        # SpeechSettings
```

### Key Patterns

1. **Client-side PDF parsing**: pdfjs-dist must be dynamically imported to avoid SSR errors. See `src/lib/pdf/pdfLoader.ts`.

2. **Script format detection**: The parser (`src/lib/parser/scriptParser.ts`) auto-detects two formats:
   - Colon format: `CHARACTER: dialogue`
   - Centered format: Character name on own line, dialogue below

3. **Practice flow**:
   - User selects character in `/setup`
   - `usePracticeSession` hook coordinates TTS playback
   - App speaks other characters' lines, pauses for user's lines
   - User clicks "Continue" to advance past their own lines

4. **State persistence**: Zustand stores use `persist` middleware to save script and settings to localStorage.

### Critical Files

- `src/lib/parser/scriptParser.ts` - Main parsing logic; handles character detection, dialogue extraction
- `src/lib/parser/formatPatterns.ts` - Regex patterns for script format detection
- `src/hooks/usePracticeSession.ts` - Coordinates TTS with practice flow
- `src/stores/practiceStore.ts` - Practice session state machine

## Script Parsing

The parser handles various script formats using regex patterns:

```typescript
// Colon format: "CHARACTER: dialogue"
const COLON_FORMAT = /^([A-Z][A-Z\s.\-']{1,30}):\s*(.*)$/;

// Centered name: All caps on own line
const CENTERED_NAME = /^([A-Z][A-Z\s.\-']{2,30})$/;

// Stage directions
const PARENTHETICAL_FORMAT = /^([A-Z][A-Z\s.\-']+)\s*\(([^)]+)\)\s*:?\s*(.*)$/;
```

To add a new format, update `src/lib/parser/formatPatterns.ts` and add detection logic in `scriptParser.ts`.

## PDF Worker Setup

The PDF.js worker must exist at `public/pdf.worker.min.mjs`. It's copied from `node_modules/pdfjs-dist/build/pdf.worker.min.mjs` during setup:

```bash
cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs public/
```

## Troubleshooting

### Turbopack Cache Error
If you see `Failed to open database` or `Loading persistence directory failed`:
```bash
rm -rf .next && npm run dev
```

### Scene Filtering Shows 0 Lines
If selecting a scene shows 0 lines in Practice Summary, the script needs to be re-parsed. Clear localStorage and re-upload the PDF.

## Development Guidelines

### React Hooks in Page Components
Page components that use Zustand stores must follow React's Rules of Hooks:
- All hooks must be called before any conditional returns
- Use `useEffect` for redirects, not inline `router.push()` during render
- Place the `if (!data) return null` guard AFTER all hook declarations

```typescript
// CORRECT
export default function Page() {
  const router = useRouter();
  const { data } = useStore();

  useEffect(() => {
    if (!data) router.push('/');
  }, [data, router]);

  // All hooks above, guard below
  if (!data) return null;

  return <div>...</div>;
}
```

### Scene Assignment
Dialogue lines use `lineNumber` (raw text line index) to match with scene `startLineIndex`. Both must reference the same coordinate system (raw text line numbers, not sequential indices).
