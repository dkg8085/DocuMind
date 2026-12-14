import type { ExtractedPage } from './documentText';

export type ChunkInput = {
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
};

export function chunkPages(pages: ExtractedPage[], maxChars = 1200, overlap = 150): ChunkInput[] {
  const chunks: ChunkInput[] = [];
  let index = 0;

  for (const page of pages) {
    const text = page.text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').trim();
    if (!text) continue;

    let start = 0;
    while (start < text.length) {
      let end = Math.min(start + maxChars, text.length);
      if (end < text.length) {
        const lastBreak = text.lastIndexOf('\n\n', end);
        if (lastBreak > start + maxChars * 0.55) end = lastBreak;
      }

      const content = text.slice(start, end).trim();
      if (content) {
        chunks.push({ chunkIndex: index++, pageNumber: page.pageNumber, content });
      }
      if (end >= text.length) break;
      start = Math.max(0, end - overlap);
    }
  }
  return chunks;
}
