import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';

export const deleteDocument = createAsyncThunk<string, string, { rejectValue: string }>(
  'documents/delete',
  async (documentId, { rejectWithValue }) => {
    try {
      await requestJson<{ message: string }>(`/api/documents/${documentId}`, { method: 'DELETE' });
      return documentId;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not delete document.');
    }
  },
);
