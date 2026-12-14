import os from 'node:os';
import path from 'node:path';
import { PDFParse } from 'pdf-parse';
import type { PageTableResult } from 'pdf-parse';
import Tesseract = require('tesseract.js');
import mammoth from 'mammoth';

export type ExtractedPage = { pageNumber: number; text: string };

const OCR_TEXT_THRESHOLD = 80;
const OCR_RENDER_SCALE = 1.75;

export async function extractDocumentText(
  buffer: Buffer,
  mimeType: string,
  fileName: string,
): Promise<ExtractedPage[]> {
  if (mimeType === 'application/pdf' || /\.pdf$/i.test(fileName)) {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    try {
      const textResult = await parser.getText();
      const tableResult = await parser.getTable();
      const pages = textResult.pages
        .map((page) => ({ pageNumber: page.num, text: page.text.trim() }))
        .sort((left, right) => left.pageNumber - right.pageNumber);

      const pagesNeedingOcr = pages.filter((page) => page.text.length < OCR_TEXT_THRESHOLD);
      if (pagesNeedingOcr.length > 0) {
        await addOcrText(parser, pagesNeedingOcr);
      }

      const tablesByPage = formatTablesByPage(tableResult.pages);
      for (const [pageNumber, tableText] of tablesByPage) {
        let page = pages.find((candidate) => candidate.pageNumber === pageNumber);
        if (!page) {
          page = { pageNumber, text: '' };
          pages.push(page);
        }
        page.text = [page.text, tableText].filter(Boolean).join('\n\n');
      }

      pages.sort((left, right) => left.pageNumber - right.pageNumber);
      return pages.length > 0 ? pages : [{ pageNumber: 1, text: '' }];
    } finally {
      await parser.destroy();
    }
  }

  if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || /\.docx$/i.test(fileName)) {
    const result = await mammoth.extractRawText({ buffer });
    return [{ pageNumber: 1, text: result.value.trim() }];
  }

  return [{ pageNumber: 1, text: buffer.toString('utf8').trim() }];
}

export function formatTablesByPage(tablePages: PageTableResult[]): Map<number, string> {
  const formattedPages = new Map<number, string>();

  for (const page of tablePages) {
    const tables = page.tables
      .map((table, tableIndex) => {
        const rows = table
          .map((row) => row.map((cell) => cell.replace(/\s+/g, ' ').trim()))
          .filter((row) => row.some(Boolean));
        if (rows.length === 0) return '';

        return `Table ${tableIndex + 1}:\n${rows.map((row) => `| ${row.join(' | ')} |`).join('\n')}`;
      })
      .filter(Boolean);

    if (tables.length > 0) formattedPages.set(page.num, tables.join('\n\n'));
  }

  return formattedPages;
}

async function addOcrText(
  parser: PDFParse,
  pages: ExtractedPage[],
): Promise<void> {
  const languageDataPath = path.join(
    path.dirname(require.resolve('@tesseract.js-data/eng')),
    '4.0.0_best_int',
  );
  const worker = await Tesseract.createWorker('eng', Tesseract.OEM.LSTM_ONLY, {
    langPath: languageDataPath,
    cachePath: path.join(os.tmpdir(), 'documind-tesseract-cache'),
    gzip: true,
  });

  try {
    await worker.setParameters({ preserve_interword_spaces: '1' });

    for (const page of pages) {
      const screenshot = await parser.getScreenshot({
        partial: [page.pageNumber],
        scale: OCR_RENDER_SCALE,
        imageBuffer: true,
        imageDataUrl: false,
      });
      const renderedPage = screenshot.pages[0];
      if (!renderedPage) {
        throw new Error(`Could not render PDF page ${page.pageNumber} for OCR.`);
      }

      const result = await worker.recognize(Buffer.from(renderedPage.data), {}, { blocks: true });
      const recognizedText = formatOcrLayout(result.data) || result.data.text.trim();
      if (recognizedText) page.text = [page.text, recognizedText].filter(Boolean).join('\n\n');
    }
  } finally {
    await worker.terminate();
  }
}

function formatOcrLayout(page: Tesseract.Page): string {
  const lines = page.blocks?.flatMap((block) => (
    block.paragraphs.flatMap((paragraph) => paragraph.lines)
  )) ?? [];

  return lines
    .map((line) => {
      const words = [...line.words].sort((left, right) => left.bbox.x0 - right.bbox.x0);
      if (words.length < 2) return line.text.trim();

      const averageWordHeight = words.reduce(
        (total, word) => total + word.bbox.y1 - word.bbox.y0,
        0,
      ) / words.length;
      const columnGap = Math.max(averageWordHeight * 1.4, 14);

      return words.reduce((text, word, index) => {
        if (index === 0) return word.text;
        const previousWord = words[index - 1];
        const gap = word.bbox.x0 - previousWord.bbox.x1;
        return `${text}${gap > columnGap ? ' | ' : ' '}${word.text}`;
      }, '');
    })
    .filter(Boolean)
    .join('\n')
    .trim();
}
