import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    activeTab: 'triage', // 'triage', 'complaints', 'dashboard', 'detail'
    detailSubTab: 'langgraph',
    isIntakeModalOpen: false,
    selectedComplaintId: null,
    searchQuery: '',
    filters: {
      status: 'All',
      severity: 'All',
      product_type: 'All'
    }
  },
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
    setDetailSubTab: (state, action) => {
      state.detailSubTab = action.payload;
    },
    openIntakeModal: (state) => {
      state.isIntakeModalOpen = true;
    },
    closeIntakeModal: (state) => {
      state.isIntakeModalOpen = false;
    },
    setSelectedComplaintId: (state, action) => {
      state.selectedComplaintId = action.payload;
      state.activeTab = 'detail';
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setFilter: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    }
  }
});

export const {
  setActiveTab,
  setDetailSubTab,
  openIntakeModal,
  closeIntakeModal,
  setSelectedComplaintId,
  setSearchQuery,
  setFilter
} = uiSlice.actions;

export default uiSlice.reducer;
