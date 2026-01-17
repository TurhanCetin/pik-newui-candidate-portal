import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/lib/axios";

export const fetchPortalSettings = createAsyncThunk(
  "portal/fetchSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(
        "/Advert/CandidatePortalSetting?customerId=231"
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "Ayarlar yüklenemedi");
    }
  }
);

export const fetchAdverts = createAsyncThunk(
  "portal/fetchAdverts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(
        "/Advert/GetAdvertPagedData?pageIndex=0&pageSize=6&customerId=231"
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || "İlanlar yüklenemedi");
    }
  }
);

const initialState = {
  settings: null,
  adverts: null,
  isLoading: false,
  isLoaded: false,
  error: null,
};

const portalSlice = createSlice({
  name: "portal",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPortalSettings.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchPortalSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
        state.isLoading = false;
        state.isLoaded = true;
      })
      .addCase(fetchPortalSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdverts.fulfilled, (state, action) => {
        state.adverts = action.payload;
      });
  },
});

export default portalSlice.reducer;
