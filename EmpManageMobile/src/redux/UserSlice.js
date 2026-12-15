import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  mode: null,
  revision: 0,
};

const userSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.revision++;
      state.mode = null;
    },

    setMode: (state, action) => {
      state.mode = action.payload;
    },

    updateUser: (state, action) => {
      state.user = {
        ...state.user,
        ...action.payload,
      };
    },

    clearUser: (state) => {
      state.user = null;
      state.mode = null;
      state.revision++;
    },

    updateUserProfileImage: (state, action) => {
      if (state.user) {
        state.user.profilePicture = action.payload;
      }
    },
  },
});

export const {
  setUser,
  setMode,
  clearUser,
  updateUser,
  updateUserProfileImage,
} = userSlice.actions;

export default userSlice.reducer;