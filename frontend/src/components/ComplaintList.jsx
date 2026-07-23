import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setSelectedComplaintId, setFilter, openIntakeModal } from '../store/uiSlice';
import { triggerAnalysis } from '../store/complaintsSlice';
import { 
  FileText, 
  Plus, 
  Filter, 
  CheckCircle, 
  AlertTriangle, 
  CopyCheck, 
  RefreshCw, 
  ChevronRight,
  Pill,
  FlaskConical
} from 'lucide-react';

export default function ComplaintList() {
  const dispatch = useDispatch();
  const { list, loading, analyzingId } = useSelector((state) => state.complaints);
  const { filters, searchQuery } = useSelector((state) => state.ui);

  const filteredList = list.filter((comp) => {
    if (filters.severity !== 'All' && comp.severity !== filters.severity) return false;
    if (filters.product_type !== 'All' && comp.product_type !== filters.product_type) return false;
    if (filters.status !== 'All' && comp.status !== filters.status) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchNum = comp.complaint_number.toLowerCase().includes(q);
      const matchProd = comp.product_name.toLowerCase().includes(q);
      const matchBatch = (comp.batch_number || '').toLowerCase().includes(q);
      const matchText = comp.complaint_text.toLowerCase().includes(q);
      if (!matchNum && !matchProd && !matchBatch && !matchText) return false;
    }
    return true;
  });

  const handleSelect = (id) => {
    dispatch(setSelectedComplaintId(id));
  };

  const handleReanalyze = (e, id) => {
    e.stopPropagation();
    dispatch(triggerAnalysis(id));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">QMS Complaint Registry</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            Full compliance audit log and AI processing workspace for pharmaceutical complaints.
          </p>
        </div>
        <button
          onClick={() => dispatch(openIntakeModal())}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Complaint Intake</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-card p-4 rounded-2xl flex flex-wrap items-center gap-4 border border-gray-800">
        <div className="flex items-center space-x-2 text-gray-400 text-xs font-semibold uppercase tracking-wider pr-2 border-r border-gray-800">
          <Filter className="w-4 h-4 text-indigo-400" />
          <span>Filters</span>
        </div>

        {/* Severity Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-xs text-gray-400">Severity:</label>
          <select
            value={filters.severity}
            onChange={(e) => dispatch(setFilter({ severity: e.target.value }))}
            className="bg-gray-900 border border-gray-800 text-gray-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Tiers</option>
            <option value="CRITICAL">Critical</option>
            <option value="MAJOR">Major</option>
            <option value="MINOR">Minor</option>
          </select>
        </div>

        {/* Product Type Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-xs text-gray-400">Product Type:</label>
          <select
            value={filters.product_type}
            onChange={(e) => dispatch(setFilter({ product_type: e.target.value }))}
            className="bg-gray-900 border border-gray-800 text-gray-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Types</option>
            <option value="FDF">FDF (Finished Dosage)</option>
            <option value="API">API (Bulk Active)</option>
          </select>
        </div>

        <div className="text-xs text-gray-400 ml-auto">
          Showing <span className="text-white font-bold">{filteredList.length}</span> of {list.length} records
        </div>
      </div>

      {/* Grid of Complaints */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredList.map((comp) => (
          <div
            key={comp.id}
            onClick={() => handleSelect(comp.id)}
            className="glass-card rounded-2xl p-5 glass-card-hover cursor-pointer flex flex-col justify-between space-y-4 border border-gray-800/80 relative overflow-hidden group"
          >
            {/* Top Row: Product Type & Severity Badge */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {comp.product_type === 'API' ? (
                    <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[11px] font-semibold">
                      <FlaskConical className="w-3 h-3" />
                      <span>API</span>
                    </span>
                  ) : (
                    <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[11px] font-semibold">
                      <Pill className="w-3 h-3" />
                      <span>FDF</span>
                    </span>
                  )}
                  <span className="font-mono text-xs text-indigo-400 font-semibold">{comp.complaint_number}</span>
                </div>

                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  comp.severity === 'CRITICAL' ? 'badge-critical' :
                  comp.severity === 'MAJOR' ? 'badge-major' : 'badge-minor'
                }`}>
                  {comp.severity}
                </span>
              </div>

              <h3 className="font-bold text-white text-base line-clamp-2 group-hover:text-indigo-300 transition-colors">
                {comp.title}
              </h3>
              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{comp.complaint_text}</p>
            </div>

            {/* Metadata Chips */}
            <div className="grid grid-cols-2 gap-2 text-xs bg-gray-900/60 p-3 rounded-xl border border-gray-800/80">
              <div>
                <span className="text-gray-500 text-[10px] uppercase font-semibold">Batch #</span>
                <p className="font-mono text-gray-200 truncate">{comp.batch_number || 'N/A'}</p>
              </div>
              <div>
                <span className="text-gray-500 text-[10px] uppercase font-semibold">Completeness</span>
                <p className="text-emerald-400 font-semibold">{comp.completeness_score}%</p>
              </div>
            </div>

            {/* Duplicate Flag Alert */}
            {comp.is_duplicate && (
              <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
                <CopyCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">Matches {comp.duplicate_match_number} ({comp.duplicate_similarity_score}%)</span>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-800/60">
              <button
                onClick={(e) => handleReanalyze(e, comp.id)}
                disabled={analyzingId === comp.id}
                className="flex items-center space-x-1.5 text-xs text-gray-400 hover:text-indigo-400 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${analyzingId === comp.id ? 'animate-spin text-indigo-400' : ''}`} />
                <span>{analyzingId === comp.id ? 'Running Graph...' : 'Re-Run Agent'}</span>
              </button>

              <div className="flex items-center space-x-1 text-xs text-indigo-400 font-semibold group-hover:translate-x-1 transition-transform">
                <span>View Workspace</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
