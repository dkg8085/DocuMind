import { containsDocumentSource } from '../sourceReferences';

describe('containsDocumentSource', () => {
  test('matches a source in JSON returned as a serialized string', () => {
    const sources = JSON.stringify([{ documentId: 'document-a', excerpt: 'private text' }]);
    expect(containsDocumentSource(sources, 'document-a')).toBe(true);
  });

  test('does not match sources from another document', () => {
    const sources = [{ documentId: 'document-a' }];
    expect(containsDocumentSource(sources, 'document-b')).toBe(false);
  });

  test('fails closed when source metadata is malformed', () => {
    expect(containsDocumentSource('{invalid json', 'document-a')).toBe(true);
  });
});
