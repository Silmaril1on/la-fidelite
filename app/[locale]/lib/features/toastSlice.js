import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  current: null,
};

const toastSlice = createSlice({
  name: "toast",
  initialState,
  reducers: {
    toastStateFromRedux: {
      reducer(state, action) {
        state.current = action.payload;
      },
      prepare({ type = "success", msg, duration = 3500 }) {
        return {
          payload: {
            id: nanoid(),
            type,
            msg,
            duration,
          },
        };
      },
    },
    clearToast(state) {
      state.current = null;
    },
  },
});

export const { toastStateFromRedux, clearToast } = toastSlice.actions;
export const selectToast = (state) => state.toast.current;

export default toastSlice.reducer;
