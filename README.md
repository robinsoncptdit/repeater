# Line Rehearsal

A web app that helps actors memorize their lines by parsing play script PDFs and using text-to-speech to speak other characters' lines during practice sessions.

## Features

- Upload PDF play scripts
- Automatic character and scene detection
- Select your character and specific scenes to practice
- Text-to-speech reads other characters' lines
- Keyboard shortcuts for hands-free practice
- Voice customization (speed, pitch, voice selection)

## Getting Started

```bash
# Install dependencies
npm install

# Copy PDF.js worker (required)
cp node_modules/pdfjs-dist/build/pdf.worker.min.mjs public/

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

1. **Upload** - Drop a PDF play script on the landing page
2. **Setup** - Select your character and optionally filter by scene
3. **Practice** - Press Play; the app speaks other characters' lines and pauses for yours
4. **Continue** - Click "I've Said My Line" or press Space to advance

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause/Continue |
| Left Arrow | Previous line |
| Right Arrow | Skip line |
| R | Repeat current line |
| Escape | Stop playback |

## Supported Script Formats

The parser auto-detects common formats:
- `CHARACTER: dialogue` (colon format)
- Character name on own line with dialogue below (centered format)

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Zustand (state management)
- pdfjs-dist (PDF parsing)
- Web Speech API (text-to-speech)

## Troubleshooting

**Cache error on startup:**
```bash
rm -rf .next && npm run dev
```

**Scene selection shows 0 lines:**
Clear browser localStorage and re-upload the PDF.

## Deploy

Deploy to Vercel:
```bash
npm run build
```

Or use the [Vercel Platform](https://vercel.com/new) for automatic deployments.
