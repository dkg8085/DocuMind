import { createSlice } from '@reduxjs/toolkit';
import { deleteDocument } from './deleteDocumentThunk';
import { listDocuments } from './listDocumentsThunk';
import { uploadDocument } from './uploadDocumentThunk';
import { logoutUser } from '../auth/logoutThunk';
import type { DocumentRecord } from './types';

type DocumentsState = {
  items: DocumentRecord[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  uploading: boolean;
  error: string | null;
};

const initialState: DocumentsState = { items: [], status: 'idle', uploading: false, error: null };

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    clearDocuments() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(listDocuments.pending, (state) => { state.status = 'loading'; state.error = null; })
      .addCase(listDocuments.fulfilled, (state, action) => { state.status = 'succeeded'; state.items = action.payload; })
      .addCase(listDocuments.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload ?? 'Could not load documents.'; })
      .addCase(uploadDocument.pending, (state) => { state.uploading = true; state.error = null; })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.uploading = false;
        state.items = [action.payload, ...state.items.filter((item) => item.name !== action.payload.name || item.id === action.payload.id)];
      })
      .addCase(uploadDocument.rejected, (state, action) => { state.uploading = false; state.error = action.payload ?? 'Document upload failed.'; })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteDocument.rejected, (state, action) => { state.error = action.payload ?? 'Could not delete document.'; });
    builder.addCase(logoutUser.fulfilled, () => initialState);
  },
});

export const { clearDocuments } = documentsSlice.actions;
export default documentsSlice.reducer;
