import { Document, Chunk, Conversation, Message } from '../models';
import { env } from '../config/env';
import { rankChunks } from '../utils/retrieval';

export type Source = {
  documentId: string;
  documentName: string;
  pageNumber: number | null;
  excerpt: string;
};

export type ChatResult = {
  conversationId: string;
  answer: string;
  sources: Source[];
};

export async function answerQuestion(userId: string, question: string, conversationId?: string): Promise<ChatResult> {
  let conversation = conversationId
    ? await Conversation.findOne({ where: { id: conversationId, userId } })
    : null;

  if (!conversation) {
    conversation = await Conversation.create({
      userId,
      title: question.slice(0, 120),
    });
  }

  await Message.create({ conversationId: conversation.id, role: 'user', content: question, sources: [] });

  const documents = await Document.findAll({
    where: { userId, active: true, status: 'ready' },
  });
  const documentIds = documents.map((document) => document.id);

  const chunks = documentIds.length
    ? await Chunk.findAll({ where: { documentId: documentIds } })
    : [];

  const documentNames = new Map(documents.map((document) => [document.id, document.name]));
  const ranked = rankChunks(question, chunks.map((chunk) => ({
    id: chunk.id,
    content: chunk.content,
    documentId: chunk.documentId,
    documentName: documentNames.get(chunk.documentId) ?? 'Document',
    pageNumber: chunk.pageNumber,
  })), 5);

  if (ranked.length === 0) {
    const answer = 'I could not find relevant information in your uploaded documents. Try rephrasing the question or upload a document that contains the answer.';
    await Message.create({ conversationId: conversation.id, role: 'assistant', content: answer, sources: [] });
    return { conversationId: conversation.id, answer, sources: [] };
  }

  const sources: Source[] = ranked.map((chunk) => ({
    documentId: chunk.documentId,
    documentName: chunk.documentName,
    pageNumber: chunk.pageNumber,
    excerpt: chunk.content.slice(0, 320),
  }));

  let answer = await answerWithOllama(question, ranked);
  if (!answer) {
    const excerpts = sources.map((source, index) => {
      const page = source.pageNumber ? `, page ${source.pageNumber}` : '';
      const excerpt = source.excerpt.replace(/\s+/g, ' ').trim();
      return `[${index + 1}] ${excerpt}${page ? ` — ${source.documentName}${page}` : ` — ${source.documentName}`}`;
    });
    answer = `Based on the documents:\n\n${excerpts.join('\n\n')}\n\nPlease verify these excerpts against the cited sources.`;
  }

  await Message.create({ conversationId: conversation.id, role: 'assistant', content: answer, sources });
  return { conversationId: conversation.id, answer, sources };
}

async function answerWithOllama(question: string, chunks: ReturnType<typeof rankChunks>): Promise<string | null> {
  if (!env.ollamaUrl) return null;

  const context = chunks.map((chunk, index) => `[Source ${index + 1}: ${chunk.documentName}, page ${chunk.pageNumber ?? 'N/A'}]\n${chunk.content}`).join('\n\n');
  try {
    const response = await fetch(`${env.ollamaUrl.replace(/\/$/, '')}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.ollamaModel,
        prompt: `Answer only from the context below. If the context does not contain the answer, say that it does not contain enough information. Cite sources using [1], [2], etc.\n\nContext:\n${context}\n\nQuestion: ${question}`,
        stream: false,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) return null;
    const data = await response.json() as { response?: string };
    return data.response?.trim() || null;
  } catch {
    return null;
  }
}
