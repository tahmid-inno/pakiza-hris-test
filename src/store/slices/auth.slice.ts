import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  AuthState,
  SetCredentialsPayload,
  SetWorkspacePayload,
} from "@/types/auth";

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  areas: [],
  companies: [],
  selectedCompany: null,
  selectedArea: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<SetCredentialsPayload>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken ?? null;
      state.areas = action.payload.areas ?? [];
      state.companies = action.payload.companies ?? [];
      state.selectedCompany = null;
      state.selectedArea = null;
      state.isAuthenticated = true;
    },

    setWorkspace: (state, action: PayloadAction<SetWorkspacePayload>) => {
      state.selectedCompany = action.payload.company;
      state.selectedArea = action.payload.area;

      if (action.payload.accessToken) {
        state.accessToken = action.payload.accessToken;
      }
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
      }
      if (state.user) {
        state.user = {
          ...state.user,
          company_id: action.payload.company.id,
          area_id: action.payload.area.id,
          area: action.payload.area.area_name,
          compliance:
            action.payload.compliance ?? action.payload.company.compliance,
        };
      }
    },

    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.areas = [];
      state.companies = [];
      state.selectedCompany = null;
      state.selectedArea = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setCredentials, setWorkspace, logout } = authSlice.actions;

export default authSlice.reducer;
