export type ChatSource = {
  documentId: string;
  documentName: string;
  pageNumber: number | null;
  excerpt: string;
};

export type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
};

export type ChatResponse = {
  conversationId: string;
  answer: string;
  sources: ChatSource[];
};
