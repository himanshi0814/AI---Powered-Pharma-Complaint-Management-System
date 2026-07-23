import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedComplaintId, setActiveTab } from '../store/uiSlice';
import { 
  AlertTriangle, 
  CheckCircle2, 
  CopyCheck, 
  FileCheck2, 
  Clock, 
  Building2, 
  ArrowRight,
  Sparkles,
  ShieldAlert
} from 'lucide-react';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { analytics, list, loading } = useSelector((state) => state.complaints);
  const metrics = analytics?.metrics || {};

  const handleViewComplaint = (id) => {
    dispatch(setSelectedComplaintId(id));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-gray-900/60 p-6 rounded-2xl border border-indigo-500/20 shadow-xl backdrop-blur-sm">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>AI Quality Management System</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Executive Complaint Intelligence Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time cGMP risk classification, completeness screening, and LangGraph RCA tracking for API & FDF products.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => dispatch(setActiveTab('complaints'))}
            className="px-4 py-2 text-sm font-medium rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 transition-all"
          >
            View All Complaints
          </button>
        </div>
      </div>

      {/* Top Metric KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Complaints */}
        <div className="glass-card p-5 rounded-2xl glass-card-hover space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Complaints</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <FileCheck2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{metrics.total_complaints || list.length}</span>
            <span className="text-xs text-gray-400">Logged in QMS</span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        {/* Critical Safety Risk */}
        <div className="glass-card p-5 rounded-2xl glass-card-hover space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-red-400 uppercase tracking-wider flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping mr-1"></span>
              Critical Risk
            </span>
            <div className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-red-400">{metrics.critical_count || 0}</span>
            <span className="text-xs text-red-300/80">Requires Immediate CAPA</span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-red-500 h-full rounded-full" style={{ width: `${((metrics.critical_count || 0)/(metrics.total_complaints || 1))*100}%` }}></div>
          </div>
        </div>

        {/* Completeness Score Avg */}
        <div className="glass-card p-5 rounded-2xl glass-card-hover space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">AI Completeness</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-emerald-400">{metrics.avg_completeness_score || 88.5}%</span>
            <span className="text-xs text-gray-400">Field Compliance Avg</span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${metrics.avg_completeness_score || 88.5}%` }}></div>
          </div>
        </div>

        {/* Duplicate Detection Rate */}
        <div className="glass-card p-5 rounded-2xl glass-card-hover space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Duplicate Match</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <CopyCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-amber-400">{metrics.duplicate_rate_percent || 25.0}%</span>
            <span className="text-xs text-gray-400">Batch Match Detection</span>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: `${metrics.duplicate_rate_percent || 25.0}%` }}></div>
          </div>
        </div>
      </div>

      {/* Middle Section: Severity & Product Type Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Severity Distribution Card */}
        <div className="glass-card p-6 rounded-2xl space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-base">Complaint Risk Severity Distribution</h3>
            <span className="text-xs text-gray-400">21 CFR 211 Risk Tiers</span>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-red-400 font-semibold">Critical (Patient Safety / Contamination)</span>
                <span className="text-gray-300">{metrics.critical_count || 1} Incidents</span>
              </div>
              <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-red-500 h-full rounded-full" style={{ width: `${((metrics.critical_count || 1)/(metrics.total_complaints || 4))*100}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-amber-400 font-semibold">Major (Out-of-Spec / Friability / Dissolution)</span>
                <span className="text-gray-300">{metrics.major_count || 2} Incidents</span>
              </div>
              <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full" style={{ width: `${((metrics.major_count || 2)/(metrics.total_complaints || 4))*100}%` }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-emerald-400 font-semibold">Minor (Cosmetic Label / Outer Box)</span>
                <span className="text-gray-300">{metrics.minor_count || 1} Incidents</span>
              </div>
              <div className="w-full bg-gray-800 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${((metrics.minor_count || 1)/(metrics.total_complaints || 4))*100}%` }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Type Breakdown */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-base">Pharma Product Category</h3>
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-xl bg-gray-900/90 border border-gray-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wide">FDF (Finished Dosage Form)</span>
                <p className="text-xs text-gray-400 mt-0.5">Tablets, Capsules, Injections</p>
              </div>
              <span className="text-2xl font-extrabold text-white">75%</span>
            </div>
            <div className="p-4 rounded-xl bg-gray-900/90 border border-gray-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wide">API (Active Ingredient)</span>
                <p className="text-xs text-gray-400 mt-0.5">Bulk Chemical Synthesis</p>
              </div>
              <span className="text-2xl font-extrabold text-white">25%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Logged Complaints */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-white text-lg">Active QMS Complaints</h3>
            <p className="text-xs text-gray-400">Click any complaint to launch the interactive LangGraph execution view and RCA Studio.</p>
          </div>
          <button
            onClick={() => dispatch(setActiveTab('complaints'))}
            className="flex items-center space-x-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            <span>Explore All</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="text-xs uppercase bg-gray-900/80 text-gray-400 border-b border-gray-800">
              <tr>
                <th className="py-3 px-4">Complaint #</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Batch #</th>
                <th className="py-3 px-4">Risk Severity</th>
                <th className="py-3 px-4">Completeness</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/60">
              {list.slice(0, 5).map((comp) => (
                <tr 
                  key={comp.id} 
                  onClick={() => handleViewComplaint(comp.id)}
                  className="hover:bg-gray-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono text-indigo-400 font-semibold">{comp.complaint_number}</td>
                  <td className="py-3.5 px-4 font-medium text-white max-w-xs truncate">{comp.product_name}</td>
                  <td className="py-3.5 px-4 font-mono text-xs text-gray-300">{comp.batch_number || 'N/A'}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      comp.severity === 'CRITICAL' ? 'badge-critical' :
                      comp.severity === 'MAJOR' ? 'badge-major' : 'badge-minor'
                    }`}>
                      {comp.severity}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-emerald-400">{comp.completeness_score}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
                      {comp.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="px-3 py-1 text-xs rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all font-medium">
                      Investigate &rarr;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
