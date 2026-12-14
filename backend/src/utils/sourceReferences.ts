export function containsDocumentSource(sources: unknown, documentId: string): boolean {
  let parsedSources = sources;
  if (typeof sources === 'string') {
    try {
      const parsed: unknown = JSON.parse(sources);
      parsedSources = parsed;
    } catch {
      return true;
    }
  }
  if (!Array.isArray(parsedSources)) return true;

  return parsedSources.some((source: unknown) => (
    source !== null
    && typeof source === 'object'
    && 'documentId' in source
    && source.documentId === documentId
  ));
}
