// Dynamic import for pdfjs-dist to avoid SSR issues
let pdfjsLib: typeof import('pdfjs-dist') | null = null;

async function getPdfJs() {
  if (pdfjsLib) return pdfjsLib;

  if (typeof window === 'undefined') {
    throw new Error('PDF parsing is only available in the browser');
  }

  pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  return pdfjsLib;
}

export interface PDFDocument {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PDFPage>;
}

export interface PDFPage {
  getTextContent: () => Promise<PDFTextContent>;
}

export interface PDFTextContent {
  items: PDFTextItem[];
}

export interface PDFTextItem {
  str: string;
  transform: number[];
}

export async function loadPdf(file: File): Promise<PDFDocument> {
  const pdfjs = await getPdfJs();
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  return loadingTask.promise as unknown as PDFDocument;
}

export interface ExtractedText {
  text: string;
  pageCount: number;
  pages: string[];
}

export async function extractTextFromPdf(pdf: PDFDocument): Promise<ExtractedText> {
  const pages: string[] = [];
  const pageCount = pdf.numPages;

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    // Build text with proper line breaks based on position
    let lastY: number | null = null;
    let pageText = '';

    for (const item of textContent.items) {
      const textItem = item as PDFTextItem;
      if (!textItem.str) continue;

      // Check if we need a new line (Y position changed significantly)
      if (lastY !== null && Math.abs(textItem.transform[5] - lastY) > 5) {
        pageText += '\n';
      } else if (pageText.length > 0 && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
        pageText += ' ';
      }

      pageText += textItem.str;
      lastY = textItem.transform[5];
    }

    pages.push(pageText.trim());
  }

  return {
    text: pages.join('\n\n'),
    pageCount,
    pages,
  };
}
