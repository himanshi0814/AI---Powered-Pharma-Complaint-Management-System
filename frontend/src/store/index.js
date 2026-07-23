import { configureStore } from '@reduxjs/toolkit';
import complaintsReducer from './complaintsSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    complaints: complaintsReducer,
    ui: uiReducer
  }
});
