import { createSlice } from '@reduxjs/toolkit';
import { fetchApiHealth } from './healthThunk';
import type { HealthStatus } from '@/lib/api';

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

type HealthState = {
  status: RequestStatus;
  data: HealthStatus | null;
  error: string | null;
};

const initialState: HealthState = { status: 'idle', data: null, error: null };

const healthSlice = createSlice({
  name: 'health',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchApiHealth.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchApiHealth.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(fetchApiHealth.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not reach the API.';
      });
  },
});

export default healthSlice.reducer;
