import { createAsyncThunk } from '@reduxjs/toolkit';
import { requestJson } from '@/lib/apiClient';
import type { HealthStatus } from '@/lib/api';

export const fetchApiHealth = createAsyncThunk<HealthStatus, void, { rejectValue: string }>(
  'health/fetchApiHealth',
  async (_, { rejectWithValue }) => {
    try {
      return await requestJson<HealthStatus>('/api/health', { cache: 'no-store' });
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Could not reach the API.');
    }
  },
);
