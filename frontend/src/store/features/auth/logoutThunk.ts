import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await requestJson<{ message: string }>('/api/auth/logout', { method: 'POST' });
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Sign out failed.');
    }
  },
);
