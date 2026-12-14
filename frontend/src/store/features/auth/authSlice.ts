import { createSlice } from '@reduxjs/toolkit';
import { loginUser } from './loginThunk';
import { registerUser } from './registerThunk';
import { getCurrentUser } from './meThunk';
import { logoutUser } from './logoutThunk';
import type { AuthResponse, AuthUser } from './types';

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

type AuthState = {
  status: RequestStatus;
  user: AuthUser | null;
  message: string | null;
  error: string | null;
};

const initialState: AuthState = { status: 'idle', user: null, message: null, error: null };

function applySuccess(state: AuthState, response: AuthResponse) {
  state.status = 'succeeded';
  state.user = response.user ?? null;
  state.message = response.message ?? 'Request completed successfully.';
  state.error = null;
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthFeedback(state) {
      state.status = 'idle';
      state.message = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.message = null;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => applySuccess(state, action.payload))
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Sign in failed.';
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.message = null;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => applySuccess(state, action.payload))
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Account creation failed.';
      })
      .addCase(getCurrentUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => applySuccess(state, action.payload))
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.status = 'failed';
        state.user = null;
        state.error = action.payload ?? 'Please sign in.';
      })
      .addCase(logoutUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.status = 'idle';
        state.user = null;
        state.message = null;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Sign out failed.';
      });
  },
});

export const { clearAuthFeedback } = authSlice.actions;
export default authSlice.reducer;
