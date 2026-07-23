import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = '/api';

export const fetchComplaints = createAsyncThunk(
  'complaints/fetchComplaints',
  async (params = {}, { rejectWithValue }) => {
    try {
      try {
        const response = await axios.get('/api/complaints', { params });
        return response.data;
      } catch (err) {
        const response = await axios.get('http://127.0.0.1:8000/api/complaints', { params });
        return response.data;
      }
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch complaints');
    }
  }
);

export const fetchComplaintById = createAsyncThunk(
  'complaints/fetchComplaintById',
  async (id, { rejectWithValue }) => {
    try {
      try {
        const response = await axios.get(`/api/complaints/${id}`);
        return response.data;
      } catch (err) {
        const response = await axios.get(`http://127.0.0.1:8000/api/complaints/${id}`);
        return response.data;
      }
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch complaint details');
    }
  }
);

export const fetchAnalytics = createAsyncThunk(
  'complaints/fetchAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      try {
        const response = await axios.get('/api/analytics/dashboard');
        return response.data;
      } catch (err) {
        const response = await axios.get('http://127.0.0.1:8000/api/analytics/dashboard');
        return response.data;
      }
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch analytics');
    }
  }
);

export const createComplaint = createAsyncThunk(
  'complaints/createComplaint',
  async (complaintData, { rejectWithValue, dispatch }) => {
    try {
      let response;
      try {
        response = await axios.post('/api/complaints', complaintData);
      } catch (err) {
        response = await axios.post('http://127.0.0.1:8000/api/complaints', complaintData);
      }
      dispatch(fetchAnalytics());
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to create complaint');
    }
  }
);

export const triggerAnalysis = createAsyncThunk(
  'complaints/triggerAnalysis',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      const response = await axios.post(`${API_BASE}/complaints/${id}/analyze`);
      dispatch(fetchAnalytics());
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to trigger AI analysis');
    }
  }
);

export const updateComplaint = createAsyncThunk(
  'complaints/updateComplaint',
  async ({ id, data }, { rejectWithValue, dispatch }) => {
    try {
      const response = await axios.put(`${API_BASE}/complaints/${id}`, data);
      dispatch(fetchAnalytics());
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update complaint');
    }
  }
);

const complaintsSlice = createSlice({
  name: 'complaints',
  initialState: {
    list: [],
    selectedComplaint: null,
    analytics: null,
    loading: false,
    analyzingId: null,
    error: null
  },
  reducers: {
    clearSelectedComplaint: (state) => {
      state.selectedComplaint = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchComplaints
      .addCase(fetchComplaints.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // fetchComplaintById
      .addCase(fetchComplaintById.fulfilled, (state, action) => {
        state.selectedComplaint = action.payload;
      })
      // fetchAnalytics
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      })
      // createComplaint
      .addCase(createComplaint.pending, (state) => {
        state.loading = true;
      })
      .addCase(createComplaint.fulfilled, (state, action) => {
        state.loading = false;
        state.list.unshift(action.payload);
        state.selectedComplaint = action.payload;
      })
      .addCase(createComplaint.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // triggerAnalysis
      .addCase(triggerAnalysis.pending, (state, action) => {
        state.analyzingId = action.meta.arg;
      })
      .addCase(triggerAnalysis.fulfilled, (state, action) => {
        state.analyzingId = null;
        state.selectedComplaint = action.payload;
        const index = state.list.findIndex((c) => c.id === action.payload.id);
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      })
      .addCase(triggerAnalysis.rejected, (state) => {
        state.analyzingId = null;
      })
      // updateComplaint
      .addCase(updateComplaint.fulfilled, (state, action) => {
        state.selectedComplaint = action.payload;
        const index = state.list.findIndex((c) => c.id === action.payload.id);
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      });
  }
});

export const { clearSelectedComplaint } = complaintsSlice.actions;
export default complaintsSlice.reducer;
