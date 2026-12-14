import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';
import type { AuthResponse } from './types';

export const getCurrentUser = createAsyncThunk<AuthResponse, void, { rejectValue: string }>(
  'auth/me',
  async (_, { rejectWithValue }) => {
    try {
      return await requestJson<AuthResponse>('/api/auth/me');
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not verify this session.');
    }
  },
);
