import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';
import type { DocumentRecord } from './types';

export const listDocuments = createAsyncThunk<DocumentRecord[], void, { rejectValue: string }>(
  'documents/list',
  async (_, { rejectWithValue }) => {
    try {
      const response = await requestJson<{ documents: DocumentRecord[] }>('/api/documents');
      return response.documents;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not load documents.');
    }
  },
);
