type SearchChunk = { id: string; content: string; documentId: string; documentName: string; pageNumber: number | null };

function terms(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

export function rankChunks(query: string, chunks: SearchChunk[], limit = 5): SearchChunk[] {
  const queryTerms = new Set(terms(query));
  if (queryTerms.size === 0) return [];

  const lengths = chunks.map((chunk) => terms(chunk.content).length || 1);
  const averageLength = lengths.reduce((sum, length) => sum + length, 0) / Math.max(lengths.length, 1);
  const documentFrequency = new Map<string, number>();
  for (const chunk of chunks) {
    for (const term of new Set(terms(chunk.content))) {
      documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
    }
  }

  return chunks
    .map((chunk, index) => {
      const frequencies = new Map<string, number>();
      for (const term of terms(chunk.content)) frequencies.set(term, (frequencies.get(term) ?? 0) + 1);

      let score = 0;
      for (const term of queryTerms) {
        const frequency = frequencies.get(term) ?? 0;
        if (!frequency) continue;
        const frequencyInDocuments = documentFrequency.get(term) ?? 0;
        const idf = Math.log(1 + (chunks.length - frequencyInDocuments + 0.5) / (frequencyInDocuments + 0.5));
        score += idf * (frequency * 2.2) / (frequency + 1.2 * (0.25 + 0.75 * lengths[index] / averageLength));
      }
      return { ...chunk, score };
    })
    .filter((chunk) => chunk.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}
