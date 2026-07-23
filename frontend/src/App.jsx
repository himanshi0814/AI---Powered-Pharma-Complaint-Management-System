import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchComplaints, fetchAnalytics } from './store/complaintsSlice';

import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import CopilotTriageView from './components/CopilotTriageView';
import Dashboard from './components/Dashboard';
import ComplaintList from './components/ComplaintList';
import ComplaintDetail from './components/ComplaintDetail';

export default function App() {
  const dispatch = useDispatch();
  const { activeTab } = useSelector((state) => state.ui);

  useEffect(() => {
    dispatch(fetchComplaints());
    dispatch(fetchAnalytics());
  }, [dispatch]);

  return (
    <div className="min-h-screen flex flex-col bg-[#090D16] text-slate-100 font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full overflow-y-auto">
          {activeTab === 'triage' && <CopilotTriageView />}
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'complaints' && <ComplaintList />}
          {activeTab === 'detail' && <ComplaintDetail />}
        </main>
      </div>
    </div>
  );
}
