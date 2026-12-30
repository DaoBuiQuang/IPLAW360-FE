import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  openMenu: {
    root: null,
    vietnam: null,
    cambodia: null,
    timkiem: null,
    system: null,
    settings: null,
    timesheet: null, // submenu của TIMESHEET (MYTIME có thể mở ROUTINES)
  },
  autoFillSettings: {
    requireApproval: false,
    loaded: false,
    supported: true,
    pendingApprovalCount: 0,
    pendingSystemApprovalCount: 0,
    updatedAt: null,
    updatedBy: null,
  },
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setOpenAtLevel: (state, { payload: { parent, key } }) => {
      state.openMenu[parent] = state.openMenu[parent] === key ? null : key;
    },
    openPath: (state, { payload: { path } }) => {
      path.forEach(({ parent, key }) => {
        state.openMenu[parent] = key;
      });
    },
    resetMenuOpen: (state) => {
      state.openMenu = { ...initialState.openMenu };
    },
    setAutoFillSettings: (state, { payload }) => {
      state.autoFillSettings = {
        ...state.autoFillSettings,
        ...(payload || {}),
      };
    },
  },
});

export const { setOpenAtLevel, openPath, resetMenuOpen, setAutoFillSettings } = uiSlice.actions;
export default uiSlice.reducer;
