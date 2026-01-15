'use client';

import { useState, useCallback } from 'react';
import { loadPdf, extractTextFromPdf } from '@/lib/pdf';
import { parseScript } from '@/lib/parser';
import type { ParsedScript } from '@/types/script';

export type ParseStatus = 'idle' | 'loading' | 'extracting' | 'parsing' | 'complete' | 'error';

export function usePdfParser() {
  const [status, setStatus] = useState<ParseStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ParsedScript | null>(null);

  const parsePdf = useCallback(async (file: File): Promise<ParsedScript | null> => {
    setStatus('loading');
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      // Step 1: Load PDF
      setProgress(25);
      const pdf = await loadPdf(file);

      // Step 2: Extract text
      setStatus('extracting');
      setProgress(50);
      const { text, pageCount } = await extractTextFromPdf(pdf);

      // Step 3: Parse script
      setStatus('parsing');
      setProgress(75);
      const parsed = await parseScript(text, file.name);
      parsed.metadata.totalPages = pageCount;

      setProgress(100);
      setStatus('complete');
      setResult(parsed);

      return parsed;
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to parse PDF';
      setError(message);
      setStatus('error');
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setProgress(0);
    setError(null);
    setResult(null);
  }, []);

  return { status, progress, error, result, parsePdf, reset };
}
