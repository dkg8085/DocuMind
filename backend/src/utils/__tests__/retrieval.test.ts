import { rankChunks } from '../retrieval';

const chunks = [
  {
    id: '1',
    documentId: 'doc-1',
    documentName: 'policy.pdf',
    pageNumber: 4,
    content: 'The annual leave policy allows 20 paid days per year.',
  },
  {
    id: '2',
    documentId: 'doc-1',
    documentName: 'policy.pdf',
    pageNumber: 5,
    content: 'The office opening time is Monday at 9 in the morning.',
  },
];

describe('rankChunks', () => {
  test('returns a result when there is only one matching chunk', () => {
    const result = rankChunks('paid leave', [chunks[0]]);
    expect(result).toHaveLength(1);
  });

  test('returns the chunk that contains the question terms', () => {
    const result = rankChunks('How much annual leave is allowed?', chunks);
    expect(result[0].id).toBe('1');
  });

  test('returns no result for unrelated text', () => {
    const result = rankChunks('quantum superconductors', chunks);
    expect(result).toHaveLength(0);
  });

  test('returns no result for an empty question', () => {
    expect(rankChunks('', chunks)).toHaveLength(0);
  });

  test('returns source metadata needed for citations', () => {
    const [result] = rankChunks('paid leave', chunks);
    expect(result.documentName).toBe('policy.pdf');
    expect(result.pageNumber).toBe(4);
  });
});
