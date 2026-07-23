import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setDetailSubTab, setActiveTab } from '../store/uiSlice';
import { triggerAnalysis } from '../store/complaintsSlice';
import LangGraphVisualizer from './LangGraphVisualizer';
import RcaCapaStudio from './RcaCapaStudio';
import SummaryReport from './SummaryReport';
import { 
  ArrowLeft, 
  GitBranch, 
  ShieldCheck, 
  CopyCheck, 
  Layers, 
  CheckSquare, 
  FileText, 
  RefreshCw, 
  Pill, 
  FlaskConical,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Building2,
  User
} from 'lucide-react';

export default function ComplaintDetail() {
  const dispatch = useDispatch();
  const { selectedComplaint, analyzingId } = useSelector((state) => state.complaints);
  const { detailSubTab } = useSelector((state) => state.ui);

  if (!selectedComplaint) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <p className="text-gray-400 text-sm">No complaint selected. Please select a complaint from the workspace.</p>
        <button
          onClick={() => dispatch(setActiveTab('complaints'))}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium text-sm"
        >
          Go to Complaints List
        </button>
      </div>
    );
  }

  const subTabs = [
    { id: 'langgraph', label: 'LangGraph Execution Trace', icon: GitBranch },
    { id: 'completeness', label: 'Completeness & Risk Check', icon: ShieldCheck, badge: `${selectedComplaint.completeness_score}%` },
    { id: 'duplicate', label: 'Duplicate Analysis', icon: CopyCheck, isDup: selectedComplaint.is_duplicate },
    { id: 'rca', label: 'RCA & Fishbone Studio', icon: Layers },
    { id: 'capa', label: 'CAPA Plan', icon: CheckSquare, count: selectedComplaint.capa_actions?.length },
    { id: 'summary', label: 'Executive Summary', icon: FileText }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Back Button */}
      <button
        onClick={() => dispatch(setActiveTab('complaints'))}
        className="flex items-center space-x-2 text-xs text-gray-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Complaints Registry</span>
      </button>

      {/* Main Metadata Workspace Header */}
      <div className="glass-card p-6 rounded-2xl border border-gray-800 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-sm text-indigo-400 font-extrabold px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                {selectedComplaint.complaint_number}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                selectedComplaint.severity === 'CRITICAL' ? 'badge-critical' :
                selectedComplaint.severity === 'MAJOR' ? 'badge-major' : 'badge-minor'
              }`}>
                {selectedComplaint.severity}
              </span>
              <span className="px-3 py-1 rounded-full text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">
                Status: {selectedComplaint.status}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold text-white tracking-tight pt-2">{selectedComplaint.title}</h1>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => dispatch(triggerAnalysis(selectedComplaint.id))}
              disabled={analyzingId === selectedComplaint.id}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 font-medium text-xs transition-all shadow-md"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${analyzingId === selectedComplaint.id ? 'animate-spin text-indigo-400' : ''}`} />
              <span>{analyzingId === selectedComplaint.id ? 'Running Graph...' : 'Re-Run AI Agent'}</span>
            </button>
          </div>
        </div>

        {/* Detail Meta Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-gray-900/80 border border-gray-800/80 text-xs">
          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Product Name</span>
            <span className="font-bold text-white flex items-center space-x-1.5 mt-0.5">
              {selectedComplaint.product_type === 'API' ? <FlaskConical className="w-3.5 h-3.5 text-cyan-400" /> : <Pill className="w-3.5 h-3.5 text-indigo-400" />}
              <span>{selectedComplaint.product_name}</span>
            </span>
          </div>

          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Batch Number</span>
            <span className="font-mono text-indigo-400 font-bold mt-0.5 block">{selectedComplaint.batch_number || 'N/A'}</span>
          </div>

          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Reporting Customer</span>
            <span className="font-medium text-gray-300 mt-0.5 block truncate">{selectedComplaint.customer_name || 'Anonymous Hospital'}</span>
          </div>

          <div>
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Sample Received</span>
            <span className={`font-semibold mt-0.5 block ${selectedComplaint.sample_received ? 'text-emerald-400' : 'text-amber-400'}`}>
              {selectedComplaint.sample_received ? 'Yes (Physical Sample In-Lab)' : 'No Physical Sample'}
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Tab Navigation Bar */}
      <div className="flex border-b border-gray-800 space-x-2 overflow-x-auto pb-1">
        {subTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = detailSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => dispatch(setDetailSubTab(tab.id))}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/40'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>

              {tab.badge && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {tab.badge}
                </span>
              )}

              {tab.isDup && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                  DUP
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content Render */}
      <div className="pt-2">
        {detailSubTab === 'langgraph' && <LangGraphVisualizer complaint={selectedComplaint} />}

        {detailSubTab === 'completeness' && (
          <div className="glass-card p-6 rounded-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <div>
                <h3 className="font-bold text-white text-lg">AI Completeness & cGMP Field Screener</h3>
                <p className="text-xs text-gray-400">Verifies mandatory 21 CFR Part 211 intake requirements.</p>
              </div>
              <div className="text-right">
                <span className="text-3xl font-extrabold text-emerald-400">{selectedComplaint.completeness_score}%</span>
                <span className="text-xs text-gray-400 block">Completeness Index</span>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-white text-sm">Missing / Recommended cGMP Fields</h4>
              {selectedComplaint.missing_fields?.length > 0 ? (
                <ul className="space-y-2">
                  {selectedComplaint.missing_fields.map((mf, i) => (
                    <li key={i} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Missing Mandatory Field: <strong>{mf}</strong></span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>All mandatory cGMP complaint logging fields are 100% complete!</span>
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-gray-900/90 border border-gray-800 space-y-2">
              <h4 className="font-bold text-white text-xs uppercase tracking-wider text-indigo-400">c-GMP Risk Reasoning</h4>
              <p className="text-xs text-gray-300 leading-relaxed">{selectedComplaint.risk_reasoning || 'Default regulatory tier assigned.'}</p>
            </div>
          </div>
        )}

        {detailSubTab === 'duplicate' && (
          <div className="glass-card p-6 rounded-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-gray-800 pb-4">
              <div>
                <h3 className="font-bold text-white text-lg">AI Duplicate Complaint Detection Engine</h3>
                <p className="text-xs text-gray-400">Scans database for matching batch, lot, or identical symptom patterns.</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                selectedComplaint.is_duplicate ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {selectedComplaint.is_duplicate ? 'Duplicate Flagged' : 'Unique Incident'}
              </span>
            </div>

            {selectedComplaint.is_duplicate ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                    <span>Matched Complaint: {selectedComplaint.duplicate_match_number}</span>
                    <span className="font-mono text-amber-400">Similarity Score: {selectedComplaint.duplicate_similarity_score}%</span>
                  </div>
                  <p className="text-xs text-gray-300">{selectedComplaint.duplicate_reasoning}</p>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-gray-900/80 border border-gray-800 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="font-bold text-white text-sm">No Duplicate Historical Matches</h4>
                <p className="text-xs text-gray-400 max-w-md mx-auto">
                  AI fuzzy matching confirmed this is an isolated incident. No matching batch or symptom patterns detected in historical logs.
                </p>
              </div>
            )}
          </div>
        )}

        {detailSubTab === 'rca' && <RcaCapaStudio complaint={selectedComplaint} />}
        {detailSubTab === 'capa' && <RcaCapaStudio complaint={selectedComplaint} />}
        {detailSubTab === 'summary' && <SummaryReport complaint={selectedComplaint} />}
      </div>
    </div>
  );
}
