import { configureStore } from "@reduxjs/toolkit";
import portalReducer from "./slices/portalSlice";

export const store = configureStore({
  reducer: {
    portal: portalReducer,
  },
});
