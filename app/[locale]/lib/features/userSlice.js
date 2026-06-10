import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  profile: null,
  session: null,
  status: "idle",
  error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserProfile(state, action) {
      state.profile = action.payload;
      state.status = "authenticated";
      state.error = null;
    },
    setAuthenticatedUser(state, action) {
      state.profile = action.payload.profile;
      state.session = action.payload.session;
      state.status = "authenticated";
      state.error = null;
    },
    setSession(state, action) {
      state.session = action.payload;
    },
    clearUser(state) {
      state.profile = null;
      state.session = null;
      state.status = "anonymous";
      state.error = null;
    },
    setUserLoading(state) {
      state.status = "loading";
      state.error = null;
    },
    setUserError(state, action) {
      state.status = "error";
      state.error = action.payload;
    },
  },
});

export const {
  setUserProfile,
  setAuthenticatedUser,
  setSession,
  clearUser,
  setUserLoading,
  setUserError,
} = userSlice.actions;

export const selectUserProfile = (state) => state.user.profile;
export const selectUserSession = (state) => state.user.session;
export const selectUserStatus = (state) => state.user.status;
export const selectUserError = (state) => state.user.error;
export const selectIsAuthenticated = (state) =>
  state.user.status === "authenticated" && Boolean(state.user.profile);

export default userSlice.reducer;
