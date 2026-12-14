import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';
import type { ChatResponse } from './types';

type AskChatInput = { question: string; conversationId?: string };

export const askChat = createAsyncThunk<ChatResponse, AskChatInput, { rejectValue: string }>(
  'chat/ask',
  async (input, { rejectWithValue }) => {
    try {
      return await requestJson<ChatResponse>('/api/chat', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not answer the question.');
    }
  },
);
