import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/auth/authSlice';
import healthReducer from './features/health/healthSlice';
import documentsReducer from './features/documents/documentsSlice';
import chatReducer from './features/chat/chatSlice';

export function makeStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      health: healthReducer,
      documents: documentsReducer,
      chat: chatReducer,
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
