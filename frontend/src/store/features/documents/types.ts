export type DocumentRecord = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  sha256: string;
  version: number;
  status: 'processing' | 'ready' | 'failed';
  createdAt: string;
};
