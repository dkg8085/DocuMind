import { extractDocumentText, formatTablesByPage } from '../documentText';

describe('extractDocumentText', () => {
  test('extracts plain text from a text upload', async () => {
    const result = await extractDocumentText(
      Buffer.from('Line one\nLine two'),
      'text/plain',
      'notes.txt',
    );
    expect(result).toEqual([{ pageNumber: 1, text: 'Line one\nLine two' }]);
  });

  test('returns a page with a failure-safe empty value for unreadable text', async () => {
    const result = await extractDocumentText(
      Buffer.from(''),
      'text/plain',
      'empty.txt',
    );
    expect(result).toEqual([{ pageNumber: 1, text: '' }]);
  });

  test('formats extracted PDF tables under their original page numbers', () => {
    const result = formatTablesByPage([
      {
        num: 3,
        tables: [[
          [' Item ', ' Details '],
          ['Deadline', '48 hours'],
          ['', ''],
        ]],
      },
    ]);

    expect(result).toEqual(new Map([
      [3, 'Table 1:\n| Item | Details |\n| Deadline | 48 hours |'],
    ]));
  });
});
