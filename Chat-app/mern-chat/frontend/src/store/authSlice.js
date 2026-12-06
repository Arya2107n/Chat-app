import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api";

const thunk = (name, path) =>
  createAsyncThunk("auth/" + name, async (body, { rejectWithValue }) => {
    try {
      return await api(path, { method: "POST", body });
    } catch (e) {
      return rejectWithValue(e.message);
    }
  });

export const register = thunk("register", "/auth/register");
export const login = thunk("login", "/auth/login");

const slice = createSlice({
  name: "auth",
  initialState: { user: JSON.parse(localStorage.getItem("user") || "null"), success: "", error: "", loading: false },
  reducers: {
    logout(state) {
      localStorage.removeItem("user");
      state.user = null;
    },
    clearMsg(state) {
      state.success = "";
      state.error = "";
    },
  },
  extraReducers: (b) => {
    for (const t of [register, login]) {
      b.addCase(t.pending, (s) => { s.loading = true; s.error = ""; s.success = ""; });
      b.addCase(t.rejected, (s, a) => { s.loading = false; s.error = a.payload || "Error"; });
    }
    b.addCase(register.fulfilled, (s, a) => { s.loading = false; s.success = a.payload.message; });
    b.addCase(login.fulfilled, (s, a) => {
      s.loading = false;
      s.user = a.payload.user;
      localStorage.setItem("user", JSON.stringify(a.payload.user));
    });
  },
});

export const { logout, clearMsg } = slice.actions;
export default slice.reducer;
