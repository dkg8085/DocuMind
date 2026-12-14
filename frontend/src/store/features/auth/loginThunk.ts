import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';
import type { AuthResponse, LoginCredentials } from './types';

export const loginUser = createAsyncThunk<AuthResponse, LoginCredentials, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await requestJson<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Sign in failed.');
    }
  },
);
