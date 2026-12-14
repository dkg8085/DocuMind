import { createSlice } from '@reduxjs/toolkit';
import { askChat } from './askChatThunk';
import type { ChatMessage, ChatSource } from './types';
import { logoutUser } from '../auth/logoutThunk';

type ChatState = {
  conversationId: string | null;
  messages: ChatMessage[];
  sources: ChatSource[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
};

const initialState: ChatState = { conversationId: null, messages: [], sources: [], status: 'idle', error: null };

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearChat(state) {
      state.conversationId = null;
      state.messages = [];
      state.sources = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(askChat.pending, (state, action) => {
        state.status = 'loading';
        state.error = null;
        state.messages.push({ role: 'user', content: action.meta.arg.question });
      })
      .addCase(askChat.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.conversationId = action.payload.conversationId;
        state.sources = action.payload.sources;
        state.messages.push({ role: 'assistant', content: action.payload.answer, sources: action.payload.sources });
      })
      .addCase(askChat.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not answer the question.';
      });
    builder.addCase(logoutUser.fulfilled, () => initialState);
  },
});

export const { clearChat } = chatSlice.actions;
export default chatSlice.reducer;
