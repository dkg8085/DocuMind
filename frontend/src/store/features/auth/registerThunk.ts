import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';
import type { AuthResponse, RegisterCredentials } from './types';

export const registerUser = createAsyncThunk<AuthResponse, RegisterCredentials, { rejectValue: string }>(
  'auth/register',
  async (credentials, { rejectWithValue }) => {
    try {
      return await requestJson<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Account creation failed.');
    }
  },
);
