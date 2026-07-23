import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateComplaint } from '../store/complaintsSlice';
import { 
  GitBranch, 
  Layers, 
  CheckSquare, 
  UserCheck, 
  Calendar, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight,
  Plus
} from 'lucide-react';

export default function RcaCapaStudio({ complaint }) {
  const dispatch = useDispatch();
  const whys = complaint?.five_whys || [];
  const fishbone = complaint?.fishbone || {};
  const capas = complaint?.capa_actions || [];

  const [capaState, setCapaState] = useState(capas);
  const [isCapaApproved, setIsCapaApproved] = useState(complaint?.status === 'CAPA Approved' || complaint?.status === 'Closed');

  const handleApproveCapa = () => {
    dispatch(updateComplaint({
      id: complaint.id,
      data: { status: 'CAPA Approved' }
    }));
    setIsCapaApproved(true);
  };

  return (
    <div className="space-y-8">
      {/* 1. 5-Whys Analysis Section */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center space-x-2">
            <GitBranch className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-lg">Root Cause Analysis — 5-Whys Methodology</h3>
          </div>
          <span className="text-xs text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 font-semibold">
            cGMP Automated RCA
          </span>
        </div>

        <div className="space-y-3 pt-2">
          {whys.map((w, index) => (
            <div 
              key={index}
              className="p-4 rounded-xl bg-gray-900/90 border border-gray-800 flex flex-col md:flex-row md:items-center justify-between gap-3 relative"
            >
              <div className="flex items-start space-x-3">
                <span className="w-7 h-7 rounded-lg bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                  W{w.level || index + 1}
                </span>
                <div>
                  <h4 className="font-bold text-gray-200 text-sm">{w.why}</h4>
                  <p className="text-xs text-emerald-400 font-medium mt-1">Answer: {w.answer}</p>
                </div>
              </div>
              <span className="text-[10px] text-gray-500 font-mono uppercase self-end md:self-center">
                Level {index + 1}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Fishbone (Ishikawa 6M) Section */}
      <div className="glass-card p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-white text-lg">Ishikawa 6M Cause-and-Effect Diagram</h3>
          </div>
          <span className="text-xs text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 font-semibold">
            Pharma Process Factors
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {Object.entries(fishbone).map(([category, items]) => (
            <div key={category} className="p-4 rounded-xl bg-gray-950/80 border border-gray-800/80 space-y-2">
              <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider block border-b border-gray-800 pb-1">
                {category}
              </span>
              <ul className="space-y-1.5 pt-1">
                {Array.isArray(items) && items.map((item, i) => (
                  <li key={i} className="text-xs text-gray-300 flex items-start space-x-1.5">
                    <span className="text-indigo-400 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 3. CAPA Recommendation & Approval */}
      <div className="glass-card p-6 rounded-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <CheckSquare className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-white text-lg">Corrective & Preventive Action (CAPA) Plan</h3>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">21 CFR Part 211.192 compliance required actions.</p>
          </div>

          <button
            onClick={handleApproveCapa}
            disabled={isCapaApproved}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
              isCapaApproved
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-default'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/25'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCapaApproved ? 'CAPA Approved & Signed' : 'Approve CAPA Execution Plan'}</span>
          </button>
        </div>

        {/* CAPA Action Cards */}
        <div className="space-y-4">
          {capaState.map((capa, index) => (
            <div key={index} className="p-4 rounded-xl bg-gray-900/90 border border-gray-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  capa.type?.includes('Containment') ? 'bg-red-500/15 text-red-400 border border-red-500/30' :
                  capa.type?.includes('Corrective') ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                  'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                }`}>
                  {capa.type}
                </span>

                <div className="flex items-center space-x-4 text-xs text-gray-400">
                  <span className="flex items-center space-x-1">
                    <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{capa.owner}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Target: {capa.target_days} Days</span>
                  </span>
                </div>
              </div>

              <p className="text-sm font-medium text-white pt-1">{capa.action}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
