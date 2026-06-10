import { configureStore } from "@reduxjs/toolkit";
import toastReducer from "../features/toastSlice";
import userReducer from "../features/userSlice";

export const makeStore = (preloadedState) =>
  configureStore({
    reducer: {
      toast: toastReducer,
      user: userReducer,
    },
    preloadedState,
    devTools: process.env.NODE_ENV !== "production",
  });
