import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  role: null,
  authId: null, 
  maNhanSu: null,
  phongBan: null,
};
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // setRole: (state, action) => {
    //   state.role = action.payload;
    // },
    setAuth: (state, action) => {
      state.authId = action.payload.authId;
      state.role = action.payload.role;
      state.maNhanSu = action.payload.maNhanSu;
      if (action.payload.phongBan !== undefined) {
        state.phongBan = action.payload.phongBan;
      }
    },
    setPhongBan: (state, action) => {
      state.phongBan = action.payload || "";
    },
    clearAuth: (state) => {
      state.role = null;
      state.authId = null;
      state.maNhanSu = null;
      state.phongBan = null;
    },
  },
});

export const { setRole, setAuth, setPhongBan, clearAuth } = authSlice.actions;

export default authSlice.reducer;
