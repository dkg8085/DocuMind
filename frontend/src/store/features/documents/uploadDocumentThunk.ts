import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';
import type { DocumentRecord } from './types';

export const uploadDocument = createAsyncThunk<DocumentRecord, File, { rejectValue: string }>(
  'documents/upload',
  async (file, { rejectWithValue }) => {
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await requestJson<{ document: DocumentRecord }>('/api/documents', {
        method: 'POST',
        body: form,
      });
      return response.document;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Document upload failed.');
    }
  },
);
