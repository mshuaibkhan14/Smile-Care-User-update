import { createSlice } from '@reduxjs/toolkit';
import {
  saveLoggedInUser,
  loadLoggedInUser,
  saveToken,
  loadToken,
  clearLoggedInUser,
} from '../utils/auth';

const initialState = {
  user: loadLoggedInUser(),
  token: loadToken(),
  isModalOpen: false,
  modalTab: 'login',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      saveLoggedInUser(action.payload.user);
      saveToken(action.payload.token);
    },
    setUser(state, action) {
      state.user = action.payload;
      saveLoggedInUser(action.payload);
    },
    logout(state) {
      state.user = null;
      state.token = null;
      clearLoggedInUser();
    },
    openAuthModal(state, action) {
      state.isModalOpen = true;
      state.modalTab = action.payload || 'login';
    },
    closeAuthModal(state) {
      state.isModalOpen = false;
    },
  },
});

export const { setCredentials, setUser, logout, openAuthModal, closeAuthModal } = authSlice.actions;
export default authSlice.reducer;
