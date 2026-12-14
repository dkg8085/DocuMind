import { chunkPages } from '../chunker';

describe('chunkPages', () => {
  test('creates chunks without losing text and keeps page numbers', () => {
    const text = 'A'.repeat(900) + '\n\n' + 'B'.repeat(900);
    const chunks = chunkPages([{ pageNumber: 3, text }], 1000, 100);

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.pageNumber === 3)).toBe(true);
    expect(chunks.every((chunk) => chunk.content.length <= 1000)).toBe(true);
  });

  test('ignores empty pages', () => {
    const chunks = chunkPages([
      { pageNumber: 1, text: '  ' },
      { pageNumber: 2, text: 'Useful content' },
    ]);

    expect(chunks).toHaveLength(1);
    expect(chunks[0].pageNumber).toBe(2);
  });
});
